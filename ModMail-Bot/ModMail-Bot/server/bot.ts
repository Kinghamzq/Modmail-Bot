import { 
  Client, 
  GatewayIntentBits, 
  Partials, 
  ChannelType, 
  type TextChannel, 
  type DMChannel,
  type Message as DiscordMessage,
  EmbedBuilder,
  ActionRowBuilder,
  ButtonBuilder,
  ButtonStyle,
  type ButtonInteraction,
  ModalBuilder,
  TextInputBuilder,
  TextInputStyle,
  type ModalSubmitInteraction
} from "discord.js";
import { storage } from "./storage";

if (!process.env.DISCORD_BOT_TOKEN) {
  console.warn("DISCORD_BOT_TOKEN is not set. Bot will not start.");
}

const client = new Client({
  intents: [
    GatewayIntentBits.Guilds,
    GatewayIntentBits.GuildMessages,
    GatewayIntentBits.DirectMessages,
    GatewayIntentBits.MessageContent,
  ],
  partials: [Partials.Channel, Partials.Message],
});

const GUILD_ID = process.env.DISCORD_GUILD_ID;
const CATEGORY_ID = process.env.DISCORD_CATEGORY_ID;

const userTicketLocks = new Map<string, Promise<void>>();

export async function initializeBot() {
  if (!process.env.DISCORD_BOT_TOKEN) return client;

  client.once("ready", () => {
    console.log(`Logged in as ${client.user?.tag}!`);
    client.user?.setActivity("📩 DM to contact support");
  });

  client.on("messageCreate", async (message) => {
    if (message.author.bot) return;
    if (message.content === "!setup") {
      if (!message.member?.permissions.has("Administrator")) {
        await message.reply("Du benötigst Administrator-Berechtigungen, um den Bot einzurichten.");
        return;
      }
      const guild = message.guild;
      if (!guild) return;

      try {
        const category = await guild.channels.create({
          name: "ModMail Tickets",
          type: ChannelType.GuildCategory,
        });
        await message.reply(`✅ Setup erfolgreich! Kategorie **${category.name}** wurde erstellt. Bitte trage die ID \`${category.id}\` in deine Secrets als \`DISCORD_CATEGORY_ID\` ein.`);
      } catch (e) {
        await message.reply("❌ Fehler beim Erstellen der Kategorie. Bitte stelle sicher, dass der Bot die Berechtigung 'Kanäle verwalten' hat.");
      }
      return;
    }
    await handleMessage(message);
  });
  client.on("interactionCreate", handleInteraction);

  await client.login(process.env.DISCORD_BOT_TOKEN);
  return client;
}

async function handleInteraction(interaction: any) {
  if (interaction.isModalSubmit()) {
    if (interaction.customId === "close_ticket_modal") {
      const reason = interaction.fields.getTextInputValue("closure_reason");
      const ticket = await storage.getTicketByThreadId(interaction.channelId);
      
      if (!ticket || ticket.status === "closed") {
        await interaction.reply({ content: "Dieses Ticket ist bereits geschlossen.", ephemeral: true });
        return;
      }

      try {
        const user = await client.users.fetch(ticket.userId);
        const row = new ActionRowBuilder<ButtonBuilder>()
          .addComponents(
            new ButtonBuilder()
              .setCustomId("confirm_close")
              .setLabel("Ticket schließen")
              .setEmoji("✅")
              .setStyle(ButtonStyle.Danger)
          );

        const embed = new EmbedBuilder()
          .setTitle("Support-Anfrage abschließen")
          .setDescription(`Das Support-Team möchte dieses Ticket schließen.\n\n**Grund:** ${reason}\n\nFalls du keine weiteren Fragen hast, klicke bitte auf den Button unten.`)
          .setColor(0xED4245)
          .setFooter({ text: `Ticket ID: ${ticket.id}` });

        await user.send({ embeds: [embed], components: [row] });
        
        // Save the reason temporarily in the DB
        await storage.updateTicketStatus(ticket.id, "open", reason);
        
        await interaction.reply({ content: `Schließungsanfrage mit Grund gesendet: *${reason}*` });
      } catch (error) {
        console.error("Failed to send close request:", error);
        await storage.updateTicketStatus(ticket.id, "closed", reason);
        await interaction.reply({ content: "Fehler beim Senden der DM. Ticket wurde mit Grund geschlossen." });
        setTimeout(async () => {
          try {
            const channel = interaction.channel as TextChannel;
            await channel.delete();
          } catch (e) {}
        }, 5000);
      }
    }
    return;
  }

  if (!interaction.isButton()) return;

  if (interaction.customId === "select_support" || interaction.customId === "select_report" || interaction.customId === "select_other") {
    const userId = interaction.user.id;
    let category = "Sonstiges";
    if (interaction.customId === "select_support") category = "Support";
    if (interaction.customId === "select_report") category = "Report";
    
    // Check if ticket already exists, if not create it now
    let ticket = await storage.getTicketByUserId(userId);
    
    if (!ticket) {
      const guild = await client.guilds.fetch(GUILD_ID!);
      if (!guild) return;

      // Create channel in category
      const channel = await guild.channels.create({
        name: `${interaction.user.username}`,
        type: ChannelType.GuildText,
        parent: CATEGORY_ID,
        topic: `Ticket für ${interaction.user.tag} (${userId}) - Kategorie: ${category}`,
      });

      // Get member roles
      let rolesString = "Keine";
      try {
        const member = await guild.members.fetch(userId);
        rolesString = member.roles.cache
          .filter(role => role.name !== "@everyone")
          .sort((a, b) => b.position - a.position)
          .map(role => role.name)
          .join(", ") || "Keine";
      } catch (e) {}

      // Create DB record
      ticket = await storage.createTicket({
        discordThreadId: channel.id,
        userId: userId,
        username: interaction.user.tag,
        status: "open",
        category: category,
        metadata: { 
          avatar: interaction.user.displayAvatarURL(),
          roles: rolesString
        },
      });

      const guildIcon = guild.iconURL();
      const embed = new EmbedBuilder()
        .setTitle("Neues Ticket")
        .setAuthor({ name: interaction.user.tag, iconURL: interaction.user.displayAvatarURL() })
        .setDescription("Ein neues Ticket wurde erstellt. Der Benutzer hat die Kategorie ausgewählt.")
        .addFields(
          { name: "Benutzer ID", value: userId, inline: true },
          { name: "Kategorie", value: category, inline: true }
        )
        .setThumbnail(guildIcon || null)
        .setColor(0x5865F2)
        .setTimestamp()
        .setFooter({ text: `Ticket ID: ${ticket.id}`, iconURL: guildIcon || undefined });

      const row = new ActionRowBuilder<ButtonBuilder>()
        .addComponents(
          new ButtonBuilder()
            .setCustomId("claim_ticket")
            .setLabel("Ticket übernehmen")
            .setEmoji("✅")
            .setStyle(ButtonStyle.Primary)
        );

      const STAFF_ROLES = ["1437186403946467461", "1448302843101708358"];
      const mentions = STAFF_ROLES.map(id => `<@&${id}>`).join(" ");

      await channel.send({ content: mentions, embeds: [embed], components: [row] });
    } else {
      await storage.updateTicketCategory(ticket.id, category);
    }

    await interaction.update({
      content: `Du hast **${category}** ausgewählt. Du kannst jetzt dein Anliegen schildern.`,
      components: []
    });
    return;
  }

  if (interaction.customId === "claim_ticket") {
    const ticketId = interaction.message.embeds[0]?.footer?.text?.split(": ")[1];
    if (!ticketId) return;

    const ticket = await storage.getTicket(parseInt(ticketId));
    if (!ticket || ticket.status === "closed") {
      await interaction.reply({ content: "Dieses Ticket ist bereits geschlossen.", ephemeral: true });
      return;
    }

    if (ticket.claimedBy) {
      await interaction.reply({ content: `Dieses Ticket wurde bereits von <@${ticket.claimedBy}> übernommen.`, ephemeral: true });
      return;
    }

    await storage.claimTicket(ticket.id, interaction.user.id);

    // Notify the user that their ticket has been claimed
    try {
      const user = await client.users.fetch(ticket.userId);
      const staffGuild = await client.guilds.fetch(GUILD_ID!);
      const guildIcon = staffGuild.iconURL();
      
      const claimEmbed = new EmbedBuilder()
        .setTitle("Ticket übernommen")
        .setAuthor({ name: staffGuild.name, iconURL: guildIcon || undefined })
        .setDescription(`Ein Supporter (**${interaction.user.tag}**) hat dein Ticket übernommen und wird dir in Kürze antworten.`)
        .setThumbnail(interaction.user.displayAvatarURL())
        .setColor(0x57F287)
        .setTimestamp()
        .setFooter({ text: staffGuild.name, iconURL: guildIcon || undefined });
      
      await user.send({ embeds: [claimEmbed] });
    } catch (e) {
      console.error("Fehler bei der Benachrichtigung des Benutzers über die Übernahme:", e);
    }

    // Update the embed and remove the claim button
    const oldEmbed = interaction.message.embeds[0];
    const newEmbed = EmbedBuilder.from(oldEmbed)
      .addFields({ name: "Claimed By", value: `<@${interaction.user.id}>`, inline: true })
      .setColor(0x57F287); // Green

    await interaction.update({
      embeds: [newEmbed],
      components: []
    });

    await interaction.followUp({ content: `Du hast das Ticket von **${ticket.username}** übernommen. Du kannst nun antworten.` });
    return;
  }

  if (interaction.customId === "initiate_close_modal") {
    const modal = new ModalBuilder()
      .setCustomId("close_ticket_modal")
      .setTitle("Ticket schließen");

    const reasonInput = new TextInputBuilder()
      .setCustomId("closure_reason")
      .setLabel("Grund für die Schließung")
      .setStyle(TextInputStyle.Paragraph)
      .setRequired(true)
      .setMinLength(5)
      .setPlaceholder("z.B. Problem gelöst, User inaktiv...");

    const firstActionRow = new ActionRowBuilder<TextInputBuilder>().addComponents(reasonInput);
    modal.addComponents(firstActionRow);

    await interaction.showModal(modal);
    return;
  }

  if (interaction.customId === "confirm_close") {
    const ticketId = interaction.message.embeds[0]?.footer?.text?.split(": ")[1];
    if (!ticketId) return;

    const ticket = await storage.getTicket(parseInt(ticketId));
    if (!ticket || ticket.status === "closed") {
      await interaction.reply({ content: "Dieses Ticket ist bereits geschlossen.", ephemeral: true });
      return;
    }

    await storage.updateTicketStatus(ticket.id, "closed");

    // Update the original message to remove buttons
    await interaction.update({
      content: "Dein Ticket wurde geschlossen. Wenn du weitere Anliegen hast, kannst du jederzeit eine neue Nachricht senden.",
      components: [],
      embeds: interaction.message.embeds
    });

    // Notify staff thread
    try {
      const threadChannel = await client.channels.fetch(ticket.discordThreadId!) as TextChannel;
      if (threadChannel) {
        await threadChannel.send("Der Benutzer hat das Ticket geschlossen.");
        setTimeout(async () => {
          try { await threadChannel.delete(); } catch (e) {}
        }, 5000);
      }
    } catch (e) {}
  }
}

async function handleMessage(message: DiscordMessage) {
  if (message.author.bot) return;

  // 1. Handle DM -> Ticket
  if (message.channel.type === ChannelType.DM) {
    await handleDM(message);
    return;
  }

  // 2. Handle Thread -> DM
  if (message.guildId === GUILD_ID && message.channel.type === ChannelType.GuildText && (message.channel as TextChannel).parentId === CATEGORY_ID) {
    if (message.content.startsWith("!")) {
      await handleStaffReply(message);
    } else {
      await handleStaffReply(message);
    }
    return;
  }
}

async function handleDM(message: DiscordMessage) {
  const userId = message.author.id;
  
  // Use a global promise-based lock to ensure atomic execution per user
  if (userTicketLocks.has(userId)) {
    console.log(`[Bot] Concurrent message from ${userId}, waiting for existing process...`);
    await userTicketLocks.get(userId);
  }

  let resolveLock: () => void;
  const lockPromise = new Promise<void>((resolve) => {
    resolveLock = resolve;
  });
  userTicketLocks.set(userId, lockPromise);

  try {
    // Check for active ticket first (DB is source of truth)
    let ticket = await storage.getTicketByUserId(userId);

    if (!ticket) {
      console.log(`[Bot] Initiating category selection for ${userId}`);
      
      // Ask the user to select a category BEFORE creating the ticket
      const selectionRow = new ActionRowBuilder<ButtonBuilder>()
        .addComponents(
          new ButtonBuilder()
            .setCustomId("select_support")
            .setLabel("Support")
            .setEmoji("🛠️")
            .setStyle(ButtonStyle.Primary),
          new ButtonBuilder()
            .setCustomId("select_report")
            .setLabel("User Report")
            .setEmoji("🚩")
            .setStyle(ButtonStyle.Secondary),
          new ButtonBuilder()
            .setCustomId("select_other")
            .setLabel("Sonstiges")
            .setEmoji("📁")
            .setStyle(ButtonStyle.Secondary)
        );

      await message.reply({ 
        content: "Willkommen beim Support! Bitte wähle zuerst eine Kategorie aus, bevor du dein Anliegen schilderst:", 
        components: [selectionRow] 
      });
      return;
    }

    if (!ticket.category) {
      await message.reply("Bitte wähle zuerst eine Kategorie aus den obenstehenden Buttons aus, bevor du schreibst.");
      return;
    }

    await relayToThread(ticket, message);

    // Log message to DB
    await storage.createMessage({
      ticketId: ticket.id,
      messageId: message.id,
      senderId: userId,
      senderName: message.author.tag,
      content: message.content,
      isStaff: false,
      attachments: message.attachments.map(a => a.url),
    });
  } catch (error) {
    console.error("Error in handleDM:", error);
  } finally {
    resolveLock!();
    userTicketLocks.delete(userId);
  }
}

async function relayToThread(ticket: any, message: DiscordMessage) {
  // Relay to existing thread
  const threadChannel = await client.channels.fetch(ticket.discordThreadId!) as TextChannel;
  if (threadChannel) {
    const embed = new EmbedBuilder()
      .setAuthor({ name: message.author.tag, iconURL: message.author.displayAvatarURL() })
      .setDescription(message.content)
      .setColor(0x5865F2) // Discord Blurple
      .setTimestamp();
    
    if (message.attachments.size > 0) {
      const firstAttachment = message.attachments.first();
      if (firstAttachment?.contentType?.startsWith("image/")) {
        embed.setImage(firstAttachment.url);
      }
    }
    
    await threadChannel.send({ embeds: [embed] });
    await message.react("📩");
  }
}

async function handleStaffReply(message: DiscordMessage) {
  // Check for commands
  if (message.content.trim().toLowerCase() === "!close") {
    await closeTicket(message);
    return;
  }

  const ticket = await storage.getTicketByThreadId(message.channel.id);
  if (!ticket || ticket.status === "closed") return;

  // Check if ticket is claimed
  if (!ticket.claimedBy) {
    await message.reply("❌ Du musst das Ticket erst übernehmen (**Ticket übernehmen** Button oben), bevor du antworten kannst.");
    return;
  }

  // Optional: Check if the person replying is the one who claimed it
  if (ticket.claimedBy !== message.author.id) {
    await message.reply(`⚠️ Dieses Ticket wird aktuell von <@${ticket.claimedBy}> bearbeitet.`);
    // We still allow other staff to reply but with a warning, or you can block it.
    // For now, let's just warn but allow the message to go through for flexibility.
  }

  // Fetch user to DM
  try {
    const user = await client.users.fetch(ticket.userId);
    const guild = await client.guilds.fetch(GUILD_ID!);
    const guildIcon = guild.iconURL();

    const embed = new EmbedBuilder()
      .setAuthor({ name: `${message.author.tag} (Support)`, iconURL: message.author.displayAvatarURL() })
      .setDescription(message.content)
      .setColor(0x57F287) // Discord Green
      .setTimestamp()
      .setFooter({ text: guild.name, iconURL: guildIcon || undefined });

    if (message.attachments.size > 0) {
      const firstAttachment = message.attachments.first();
      if (firstAttachment?.contentType?.startsWith("image/")) {
        embed.setImage(firstAttachment.url);
      }
    }

    await user.send({ embeds: [embed] });

    // React with the receipt emoji
    await message.react("📩");

    // Log message
    await storage.createMessage({
      ticketId: ticket.id,
      messageId: message.id,
      senderId: message.author.id,
      senderName: message.author.tag,
      content: message.content,
      isStaff: true,
      attachments: message.attachments.map(a => a.url),
    });

  } catch (error) {
    console.error("Fehler beim Senden der DM:", error);
    await message.reply("❌ Fehler beim Senden der DM. Der Benutzer hat möglicherweise DMs deaktiviert.");
  }
}

async function closeTicket(message: DiscordMessage) {
  const ticket = await storage.getTicketByThreadId(message.channel.id);
  if (!ticket || ticket.status === "closed") return;

  // We need an interaction to show a modal. 
  // Since this is triggered by !close, we can't show a modal directly.
  // Instead, let's provide a button for staff to initiate the close with reason.
  const row = new ActionRowBuilder<ButtonBuilder>()
    .addComponents(
      new ButtonBuilder()
        .setCustomId("initiate_close_modal")
        .setLabel("Schließen mit Grund")
        .setEmoji("🔒")
        .setStyle(ButtonStyle.Danger)
    );

  await message.reply({ 
    content: "Klicke auf den Button, um das Ticket mit einem Grund zu schließen:", 
    components: [row] 
  });
}
