const QRCode = require('qrcode');
const fs = require('fs');
const path = require('path');
const nodemailer = require('nodemailer');

// Cache des assets officiels pour affichage CID universel
const aseguimLogoPath = path.join(__dirname, '../../public/assets/aseguim_logo.jpeg');
const brandingGuineePath = path.join(__dirname, '../../public/assets/branding_guinee.jpg');
const aseguimLogoExists = fs.existsSync(aseguimLogoPath);
const brandingGuineeExists = fs.existsSync(brandingGuineePath);

const getLogoBase64 = () => {
    try {
        if (aseguimLogoExists) {
            return fs.readFileSync(aseguimLogoPath).toString('base64');
        }
    } catch (err) {
        console.error('[MAILER] Logo loading error:', err);
    }
    return null;
};

const logoBase64 = getLogoBase64();

// Transporters SMTP Brevo avec Connection Pooling multi-ports (Résistant aux pare-feux des hébergeurs cloud comme Render)
const cachedTransporters = {};

const getTransporter = (port = 465) => {
    if (!process.env.BREVO_SMTP_USER || !process.env.BREVO_API_KEY) return null;
    if (!cachedTransporters[port]) {
        const isSecure = (port === 465);
        cachedTransporters[port] = nodemailer.createTransport({
            host: 'smtp-relay.brevo.com',
            port: port,
            secure: isSecure, // Port 465 = SSL direct (évite le blocage STARTTLS sur Render)
            pool: true,       // Réutilisation des sockets TLS
            maxConnections: 5,
            maxMessages: 100,
            rateDelta: 1000,
            rateLimit: 5,
            connectionTimeout: 5000,
            greetingTimeout: 4000,
            socketTimeout: 20000,
            auth: {
                user: process.env.BREVO_SMTP_USER,
                pass: process.env.BREVO_API_KEY
            }
        });
    }
    return cachedTransporters[port];
};

// Dispatcher universel avec basculement automatique de ports (465 SSL -> 2525 -> 587)
const dispatchEmail = async (emailData) => {
    const fromAddress = process.env.MAIL_FROM_ADDRESS || 'ahmedbangoura852@gmail.com';
    const fromName = process.env.MAIL_FROM_NAME || "48 Heures de l'ASEGUIM Mohammédia";

    // Injection automatique des 2 logos officiels pour affichage CID universel (depuis le cache)
    const defaultAttachments = [];
    if (aseguimLogoExists) {
        defaultAttachments.push({
            name: 'aseguim_logo.jpeg',
            path: aseguimLogoPath,
            cid: 'aseguim_logo'
        });
    }
    if (brandingGuineeExists) {
        defaultAttachments.push({
            name: 'branding_guinee.jpg',
            path: brandingGuineePath,
            cid: 'branding_guinee'
        });
    }

    const userAttachments = emailData.attachment || [];
    defaultAttachments.forEach(defAtt => {
        if (!userAttachments.some(a => a.cid === defAtt.cid)) {
            userAttachments.push(defAtt);
        }
    });
    emailData.attachment = userAttachments;

    const recipients = emailData.to.map(t => typeof t === 'string' ? t : (t.email || t.name)).join(', ');
    const mailOptions = {
        from: `"${fromName}" <${fromAddress}>`,
        to: recipients,
        subject: emailData.subject,
        html: emailData.htmlContent,
        attachments: (emailData.attachment || []).map(att => {
            const item = {
                filename: att.name || 'document',
                cid: att.cid
            };
            if (att.path) {
                item.path = att.path;
            } else if (att.content) {
                item.content = att.content;
                item.encoding = 'base64';
            }
            return item;
        })
    };

    // Ordre de priorité des ports :
    // 1. Port 465 (SSL direct) : passe les pare-feux Render/AWS car chiffré dès la première trame
    // 2. Port 2525 (Alternative officielle Brevo pour le cloud)
    // 3. Port 587 (Standard avec STARTTLS)
    const configuredPort = process.env.BREVO_SMTP_PORT ? parseInt(process.env.BREVO_SMTP_PORT) : 465;
    const portsToTry = [configuredPort, 465, 2525, 587].filter((p, i, self) => self.indexOf(p) === i);

    let lastError = null;
    for (const port of portsToTry) {
        try {
            const transporter = getTransporter(port);
            if (!transporter) break;

            const info = await transporter.sendMail(mailOptions);
            console.log(`[MAILER] Sent successfully via Brevo SMTP (Port ${port}) to ${recipients} (ID: ${info.messageId})`);
            return { messageId: info.messageId, status: 'sent', port };
        } catch (err) {
            console.warn(`[MAILER] Warning: Envoi sur le Port ${port} a échoué (${err.code || err.message}). Essai du port suivant...`);
            lastError = err;
        }
    }

    if (lastError) {
        console.error(`[MAILER] Tous les ports SMTP ont échoué pour ${recipients}:`, lastError.message);
        throw lastError;
    }

    // Fallback : Brevo REST API
    const apiKey = process.env.BREVO_API_KEY;
    const url = 'https://api.brevo.com/v3/smtp/email';
    const response = await fetch(url, {
        method: 'POST',
        headers: {
            'Content-Type': 'application/json',
            'api-key': apiKey
        },
        body: JSON.stringify(emailData)
    });

    const result = await response.json();
    if (!response.ok) {
        console.error('[MAILER] Brevo API Error:', result);
        throw new Error(result.message || 'Failed to send email via Brevo');
    }
    console.log('[MAILER] Email sent successfully via API:', result.messageId);
    return result;
};

// Couleurs sobres institutionnelles par catégorie pour le badge
const getCategoryBadgeDetails = (cat = '') => {
    const c = (cat || '').toLowerCase();
    if (c.includes('vip') || c.includes('honneur')) {
        return {
            label: "PASS VIP & INVITÉ D'HONNEUR",
            bgColor: "#8C6D23", // Doré / Laiton corporate
            textColor: "#FFFFFF"
        };
    }
    if (c.includes('intervenant') || c.includes('panéliste') || c.includes('expert') || c.includes('speaker')) {
        return {
            label: "INTERVENANT & PANÉLISTE",
            bgColor: "#0F2744", // Bleu marine institutionnel
            textColor: "#FFFFFF"
        };
    }
    if (c.includes('presse') || c.includes('média') || c.includes('media') || c.includes('journal')) {
        return {
            label: "PRESSE & MÉDIAS ACCRÉDITÉS",
            bgColor: "#2D3748", // Anthracite neutre
            textColor: "#FFFFFF"
        };
    }
    if (c.includes('entreprise') || c.includes('partenaire') || c.includes('sponsor') || c.includes('exposant')) {
        return {
            label: "ENTREPRISE & PARTENAIRE B2B",
            bgColor: "#044335", // Vert bouteille
            textColor: "#FFFFFF"
        };
    }
    if (c.includes('staff') || c.includes('organisation') || c.includes('comité')) {
        return {
            label: "ORGANISATION & STAFF ASEGUIM",
            bgColor: "#1F2937",
            textColor: "#FFFFFF"
        };
    }
    return {
        label: "PASS PARTICIPANT OFFICIEL",
        bgColor: "#044335", // Vert bouteille / Émeraude foncé
        textColor: "#FFFFFF"
    };
};

// Styles responsives universels pour clients emails mobiles (iOS, Android, Gmail, Outlook)
const universalHeadStyles = `
    <style>
        @media only screen and (max-width: 600px) {
            .email-container { width: 100% !important; max-width: 100% !important; }
            .content-padding { padding: 22px 16px !important; }
            .header-padding { padding: 14px 14px !important; }
            .mobile-stack { display: block !important; width: 100% !important; box-sizing: border-box !important; }
            .mobile-pad { padding: 12px 12px !important; }
            .mobile-title { font-size: 17px !important; line-height: 1.35 !important; }
            .mobile-badge-col { width: 50% !important; font-size: 9px !important; padding: 6px 3px !important; }
            .mobile-otp-code { font-size: 28px !important; letter-spacing: 6px !important; }
        }
    </style>
`;

// En-tête officiel et sobre avec les deux logos (ASEGUIM et Branding Guinée)
const renderUniversalHeader = () => `
<!-- EN-TÊTE SOBRE & OFFICIEL AVEC LES DEUX LOGOS (OPTIMISÉ MOBILE) -->
<tr>
    <td class="header-padding" style="padding: 16px 20px 14px; border-bottom: 1px solid #E5E7EB; background-color: #FFFFFF;">
        <table width="100%" cellpadding="0" cellspacing="0" border="0">
            <tr>
                <td align="left" valign="middle" style="width: 70px;">
                    <img src="cid:aseguim_logo" alt="ASEGUIM" height="34" style="display: block; height: 34px; max-height: 34px; width: auto; border-radius: 4px;" border="0" />
                </td>
                <td align="center" valign="middle" style="padding: 0 6px;">
                    <div style="font-size: 13px; font-weight: 800; color: #111827; letter-spacing: -0.2px; text-transform: uppercase; line-height: 1.25;">
                        48 Heures de l'ASEGUIM
                    </div>
                    <div style="font-size: 9.5px; font-weight: 700; color: #044335; letter-spacing: 0.8px; text-transform: uppercase; margin-top: 2px;">
                        Mohammédia • Édition 2026
                    </div>
                </td>
                <td align="right" valign="middle" style="width: 70px;">
                    <img src="cid:branding_guinee" alt="Branding Guinée" height="34" style="display: block; height: 34px; max-height: 34px; width: auto; border-radius: 4px; margin-left: auto;" border="0" />
                </td>
            </tr>
        </table>
    </td>
</tr>
`;

/* ========================================================================== */
/* 1. CONFIRMATION D'ACCRÉDITATION AVEC DÉLIVRANCE DU BADGE (J-X)             */
/* ========================================================================== */
const sendConfirmationEmail = async (participant) => {
    console.log(`[MAILER] Preparing Official White Letter Accreditation Pass for ${participant.email}...`);

    try {
        const urn = (participant.qrCodeToken || `ASG26-${participant.id}`).substring(0, 10).toUpperCase();
        const catInfo = getCategoryBadgeDetails(participant.categorieBadge);
        const fullName = `${participant.prenom || ''} ${participant.nom || ''}`.trim() || 'Invité d\'Honneur';
        const initial = (participant.prenom || 'A').charAt(0).toUpperCase();
        const delegation = participant.entreprise || "Délégation d'Honneur • Diaspora Guinéenne";
        const qrData = participant.qrCodeToken || `ASG26-DEL-${participant.id}`;

        const qrDataUrl = await QRCode.toDataURL(qrData, {
            margin: 1,
            width: 220,
            color: { dark: '#111827', light: '#FFFFFF' }
        });
        const qrBase64 = qrDataUrl.split('base64,')[1];

        const emailData = {
            sender: {
                name: process.env.MAIL_FROM_NAME || "48 Heures de l'ASEGUIM",
                email: process.env.MAIL_FROM_ADDRESS || 'ahmedbangoura852@gmail.com'
            },
            to: [{
                email: participant.email,
                name: fullName
            }],
            subject: "Confirmation d'accréditation officielle — 48 Heures de l'ASEGUIM Mohammédia 2026",
            htmlContent: `
<!DOCTYPE html>
<html lang="fr">
<head>
    <meta charset="utf-8">
    <meta name="viewport" content="width=device-width, initial-scale=1.0">
    <title>Confirmation d'accréditation officielle — 48 Heures de l'ASEGUIM Mohammédia 2026</title>
    ${universalHeadStyles}
</head>
<body style="margin: 0; padding: 0; background-color: #F8F9FA; font-family: Arial, -apple-system, BlinkMacSystemFont, 'Segoe UI', Roboto, Helvetica, sans-serif; -webkit-font-smoothing: antialiased; color: #1F2937;">
    <table role="presentation" width="100%" cellpadding="0" cellspacing="0" border="0" style="background-color: #F8F9FA; margin: 0; padding: 24px 8px;">
        <tr>
            <td align="center">
                
                <!-- CONTENEUR PRINCIPAL (OPTIMISÉ MOBILE) -->
                <table class="email-container" role="presentation" width="100%" cellpadding="0" cellspacing="0" border="0" style="max-width: 580px; width: 100%; background-color: #FFFFFF; border: 1px solid #E5E7EB; border-radius: 8px; overflow: hidden; box-shadow: 0 4px 16px rgba(0,0,0,0.03);">
                    
                    ${renderUniversalHeader()}

                    <!-- CORPS DE LA LETTRE EXÉCUTIVE -->
                    <tr>
                        <td class="content-padding" style="padding: 24px 20px;">
                            <div style="margin-bottom: 14px;">
                                <span style="font-size: 10px; font-weight: 800; color: #044335; text-transform: uppercase; letter-spacing: 1px; background-color: #ECFDF5; border: 1px solid #A7F3D0; padding: 4px 10px; border-radius: 4px; display: inline-block;">
                                    ACCRÉDITATION OFFICIELLE VALIDÉE
                                </span>
                            </div>

                            <p style="margin: 0 0 14px; font-size: 15px; font-weight: 700; color: #111827;">
                                Madame, Monsieur ${fullName},
                            </p>
                            
                            <p style="margin: 0 0 14px; font-size: 14px; line-height: 1.6; color: #374151;">
                                Le Bureau Exécutif de l'Association des Stagiaires, Étudiants et Diplômés Guinéens de Mohammédia (ASEGUIM) a l'honneur de vous confirmer la validation de votre accréditation officielle pour la convention annuelle des <b>48 Heures de l'ASEGUIM</b>.
                            </p>

                            <p style="margin: 0 0 24px; font-size: 14px; line-height: 1.6; color: #374151;">
                                Placée sous le haut patronage de nos partenaires institutionnels et sous le thème :<br>
                                <span style="font-weight: 700; color: #111827;">« Innovation, Leadership et Entrepreneuriat : la diaspora guinéenne à l'horizon Simandou 2040 »</span>, cette rencontre réunira les délégations de cadres, chefs d'entreprises et étudiants de tout le Royaume.
                            </p>

                            <!-- =================================================== -->
                            <!-- BADGE D'ACCRÉDITATION OFFICIEL INTEGRÉ DANS L'EMAIL -->
                            <!-- =================================================== -->
                            <div style="border: 1.5px solid #D1D5DB; border-radius: 8px; background-color: #FFFFFF; overflow: hidden; margin: 0 0 28px;">
                                
                                <!-- HAUT DU BADGE : LOGOS & INTITULÉ DU SOMMET -->
                                <div style="background-color: #F9FAFB; padding: 14px 16px 12px; border-bottom: 1px solid #E5E7EB; text-align: center;">
                                    <table width="100%" cellpadding="0" cellspacing="0" border="0">
                                        <tr>
                                            <td align="left" valign="middle" style="width: 75px;">
                                                <img src="cid:aseguim_logo" alt="ASEGUIM" height="34" style="display: block; height: 34px; max-height: 34px; width: auto; border-radius: 4px;" border="0" />
                                            </td>
                                            <td align="center" valign="middle" style="font-size: 10px; font-weight: 800; color: #4B5563; letter-spacing: 0.8px; text-transform: uppercase; padding: 0 6px;">
                                                SOMMET ÉCONOMIQUE &amp; CADRES
                                            </td>
                                            <td align="right" valign="middle" style="width: 75px;">
                                                <img src="cid:branding_guinee" alt="Branding Guinée" height="34" style="display: block; height: 34px; max-height: 34px; width: auto; border-radius: 4px; margin-left: auto;" border="0" />
                                            </td>
                                        </tr>
                                    </table>
                                    <div style="font-size: 9px; font-weight: 700; color: #4B5563; text-transform: uppercase; letter-spacing: 0.8px; margin-top: 8px;">
                                        48 HEURES DE L'ASEGUIM MOHAMMÉDIA • FACULTÉ DE SCIENCE JURIDIQUE DE MOHAMMEDIA • 27 &amp; 28 NOVEMBRE 2026
                                    </div>
                                </div>

                                <!-- RUBAN DE RANG SUPÉRIEUR -->
                                <div style="background-color: #044335; color: #FFFFFF; padding: 8px 12px; text-align: center; font-size: 10px; font-weight: 800; letter-spacing: 1.5px; text-transform: uppercase;">
                                    OFFICIAL ACCREDITATION • PROTOCOLE DIPLOMATIQUE &amp; DÉLÉGATION
                                </div>

                                <!-- TITULAIRE DU BADGE -->
                                <div style="padding: 22px 16px 18px; text-align: center; background-color: #FFFFFF;">
                                    <div style="font-size: 20px; font-weight: 900; color: #111827; letter-spacing: -0.3px; line-height: 1.2; text-transform: uppercase;">
                                        ${fullName}
                                    </div>
                                    <div style="font-size: 12.5px; font-weight: 600; color: #4B5563; margin-top: 6px;">
                                        ${delegation}
                                    </div>
                                </div>

                                <!-- BANDEAU DE CATÉGORIE DYNAMIQUE -->
                                <div style="background-color: ${catInfo.bgColor}; color: ${catInfo.textColor}; padding: 9px 12px; text-align: center; font-size: 11px; font-weight: 800; letter-spacing: 1.8px; text-transform: uppercase;">
                                    ${catInfo.label}
                                </div>

                                <!-- CARTIER DE CONTRÔLE SÉCURISÉ -->
                                <div style="padding: 20px 16px; background-color: #FAFAFA; border-top: 1px solid #E5E7EB; border-bottom: 1px solid #E5E7EB;">
                                    <table width="100%" cellpadding="0" cellspacing="0" border="0" style="margin-bottom: 12px;">
                                        <tr>
                                            <td align="left" style="font-size: 9.5px; font-weight: 800; letter-spacing: 1px; color: #6B7280; text-transform: uppercase;">
                                                CONTRÔLE D'ACCÈS ÉLECTRONIQUE
                                            </td>
                                            <td align="right" style="font-family: monospace; font-size: 10.5px; font-weight: 800; color: #111827;">
                                                ID: ASG26-${participant.id || '10482'}
                                            </td>
                                        </tr>
                                    </table>

                                    <!-- QR CODE NET ET CENTRÉ -->
                                    <div style="text-align: center; padding: 6px 0;">
                                        <div style="display: inline-block; padding: 10px; background: #FFFFFF; border: 1.5px solid #D1D5DB; border-radius: 6px;">
                                            <img src="https://api.qrserver.com/v1/create-qr-code/?size=160x160&data=${encodeURIComponent(qrData)}&color=111827" width="130" height="130" alt="QR Code d'accès" style="display: block; margin: 0 auto;" />
                                        </div>
                                    </div>

                                    <!-- CODE-BARRES VECTORIEL INSTITUTIONNEL -->
                                    <div style="text-align: center; margin-top: 12px;">
                                        <table role="presentation" cellpadding="0" cellspacing="0" border="0" align="center" style="margin: 0 auto 6px;">
                                            <tr>
                                                <td style="width: 2px; height: 30px; background-color: #111827;"></td>
                                                <td style="width: 3px; height: 30px; background-color: #FAFAFA;"></td>
                                                <td style="width: 4px; height: 30px; background-color: #111827;"></td>
                                                <td style="width: 2px; height: 30px; background-color: #FAFAFA;"></td>
                                                <td style="width: 1px; height: 30px; background-color: #111827;"></td>
                                                <td style="width: 3px; height: 30px; background-color: #FAFAFA;"></td>
                                                <td style="width: 3px; height: 30px; background-color: #111827;"></td>
                                                <td style="width: 2px; height: 30px; background-color: #FAFAFA;"></td>
                                                <td style="width: 5px; height: 30px; background-color: #111827;"></td>
                                                <td style="width: 2px; height: 30px; background-color: #FAFAFA;"></td>
                                                <td style="width: 2px; height: 30px; background-color: #111827;"></td>
                                                <td style="width: 4px; height: 30px; background-color: #FAFAFA;"></td>
                                                <td style="width: 3px; height: 30px; background-color: #111827;"></td>
                                                <td style="width: 1px; height: 30px; background-color: #FAFAFA;"></td>
                                                <td style="width: 4px; height: 30px; background-color: #111827;"></td>
                                                <td style="width: 2px; height: 30px; background-color: #FAFAFA;"></td>
                                                <td style="width: 2px; height: 30px; background-color: #111827;"></td>
                                                <td style="width: 3px; height: 30px; background-color: #FAFAFA;"></td>
                                                <td style="width: 4px; height: 30px; background-color: #111827;"></td>
                                                <td style="width: 2px; height: 30px; background-color: #FAFAFA;"></td>
                                                <td style="width: 2px; height: 30px; background-color: #111827;"></td>
                                                <td style="width: 3px; height: 30px; background-color: #FAFAFA;"></td>
                                                <td style="width: 5px; height: 30px; background-color: #111827;"></td>
                                                <td style="width: 1px; height: 30px; background-color: #FAFAFA;"></td>
                                                <td style="width: 3px; height: 30px; background-color: #111827;"></td>
                                            </tr>
                                        </table>
                                        <div style="font-family: monospace; font-size: 11px; font-weight: 700; color: #374151; letter-spacing: 2px;">
                                            *ASG26-DEL-${participant.id || '10482'}*
                                        </div>
                                    </div>
                                </div>

                                <!-- GRILLE DES 4 PILULES D'ACCÈS (2x2 RESPONSIVE MOBILE) -->
                                <div style="padding: 12px 14px; background-color: #FFFFFF; border-bottom: 1px solid #E5E7EB;">
                                    <table width="100%" cellpadding="0" cellspacing="4" border="0">
                                        <tr>
                                            <td width="50%" align="center" style="background-color: #F3F4F6; border: 1px solid #E5E7EB; border-radius: 4px; padding: 7px 4px; font-size: 9.5px; font-weight: 700; color: #111827; text-transform: uppercase;">
                                                Plénière Faculté de Science Juridique de Mohammedia
                                            </td>
                                            <td width="50%" align="center" style="background-color: #F3F4F6; border: 1px solid #E5E7EB; border-radius: 4px; padding: 7px 4px; font-size: 9.5px; font-weight: 700; color: #111827; text-transform: uppercase;">
                                                3 Panels Simandou
                                            </td>
                                        </tr>
                                        <tr>
                                            <td width="50%" align="center" style="background-color: #F3F4F6; border: 1px solid #E5E7EB; border-radius: 4px; padding: 7px 4px; font-size: 9.5px; font-weight: 700; color: #111827; text-transform: uppercase;">
                                                Espace B2B
                                            </td>
                                            <td width="50%" align="center" style="background-color: #F3F4F6; border: 1px solid #E5E7EB; border-radius: 4px; padding: 7px 4px; font-size: 9.5px; font-weight: 700; color: #111827; text-transform: uppercase;">
                                                Pitch Challenge
                                            </td>
                                        </tr>
                                    </table>
                                </div>

                                <!-- LIGNE DES PARTENAIRES INSTITUTIONNELS -->
                                <div style="padding: 10px 14px; background-color: #F9FAFB; text-align: center; font-size: 8.5px; font-weight: 700; color: #6B7280; letter-spacing: 0.5px; text-transform: uppercase; line-height: 1.4;">
                                    PARTENAIRES INSTITUTIONNELS : MINISTÈRE DU PLAN • SOGUIBEC • FACULTÉ DE SCIENCE JURIDIQUE DE MOHAMMEDIA • ANAIM • FAP-GAZ
                                </div>
                            </div>

                            <!-- RAPPEL LOGISTIQUE SUCCINCT -->
                            <div style="margin-bottom: 24px;">
                                <div style="font-size: 10.5px; font-weight: 800; text-transform: uppercase; letter-spacing: 1.5px; color: #111827; margin-bottom: 10px; border-bottom: 1.5px solid #111827; padding-bottom: 5px;">
                                    DISPOSITIONS PRATIQUES &amp; HORAIRES
                                </div>

                                <table width="100%" cellpadding="0" cellspacing="0" border="0" style="border: 1px solid #E5E7EB; border-radius: 6px; overflow: hidden;">
                                    <tr style="background-color: #F9FAFB;">
                                        <td class="mobile-stack" width="50%" style="padding: 14px 16px; border-right: 1px solid #E5E7EB; border-bottom: 1px solid #E5E7EB;" valign="top">
                                            <div style="font-size: 9.5px; font-weight: 800; text-transform: uppercase; color: #6B7280; letter-spacing: 1px; margin-bottom: 4px;">
                                                DATES &amp; HORAIRES
                                            </div>
                                            <div style="font-size: 13px; font-weight: 700; color: #111827;">
                                                Vendredi 27 &amp; Samedi 28 Novembre 2026
                                            </div>
                                            <div style="font-size: 11.5px; color: #4B5563; margin-top: 2px;">
                                                Ouverture des émargements : 08h30
                                            </div>
                                        </td>
                                        <td class="mobile-stack" width="50%" style="padding: 14px 16px; border-bottom: 1px solid #E5E7EB;" valign="top">
                                            <div style="font-size: 9.5px; font-weight: 800; text-transform: uppercase; color: #6B7280; letter-spacing: 1px; margin-bottom: 4px;">
                                                LIEU DE LA CONVENTION
                                            </div>
                                            <div style="font-size: 13px; font-weight: 700; color: #111827;">
                                                Faculté de Science Juridique de Mohammedia
                                            </div>
                                            <div style="font-size: 11.5px; color: #4B5563; margin-top: 2px;">
                                                Mohammédia, Royaume du Maroc
                                            </div>
                                        </td>
                                    </tr>
                                </table>
                            </div>

                            <!-- CONSIGNE DE FILTRAGE PROTOCOLAIRE -->
                            <div style="background-color: #F9FAFB; border-left: 3px solid #044335; padding: 14px 16px; margin-bottom: 22px;">
                                <div style="font-size: 10.5px; font-weight: 800; color: #111827; text-transform: uppercase; letter-spacing: 0.5px; margin-bottom: 3px;">
                                    CONSIGNE DE FILTRAGE PROTOCOLAIRE
                                </div>
                                <div style="font-size: 12px; color: #4B5563; line-height: 1.5;">
                                    La présentation de ce pass électronique sur smartphone ou au format imprimé est strictement obligatoire dès le portique d'accueil pour la remise de votre badge physique officiel.
                                </div>
                            </div>

                            <p style="margin: 0; font-size: 13px; color: #374151; line-height: 1.55;">
                                En vous remerciant de votre confiance et de votre engagement au service de l'excellence de la jeunesse guinéenne.
                            </p>
                        </td>
                    </tr>

                    <!-- PIED DU MESSAGE OFFICIEL -->
                    <tr>
                        <td style="padding: 18px 20px; background-color: #F9FAFB; border-top: 1px solid #E5E7EB; text-align: center;">
                            <div style="font-size: 10.5px; font-weight: 700; color: #6B7280; text-transform: uppercase; letter-spacing: 0.8px;">
                                Bureau Exécutif de l'ASEGUIM Mohammédia
                            </div>
                            <div style="font-size: 9.5px; color: #9CA3AF; margin-top: 5px;">
                                © 2026 ASEGUIM. Faculté de Science Juridique de Mohammedia • Tous droits réservés.
                            </div>
                        </td>
                    </tr>

                </table>
            </td>
        </tr>
    </table>
</body>
</html>
            `,
            attachment: [
                {
                    content: qrBase64,
                    name: 'Pass_Accreditation_QR.png'
                }
            ]
        };

        return await dispatchEmail(emailData);

    } catch (error) {
        console.error(`[MAILER] Error in sendConfirmationEmail:`, error);
        throw error;
    }
};

/* ========================================================================== */
/* 2. RAPPEL PROTOCOLAIRE À J-1 (VEILLE DU SOMMET)                           */
/* ========================================================================== */
const sendReminderEmail = async (email, name = 'Invité d\'Honneur', role = 'Participant Officiel') => {
    console.log(`[MAILER] Sending Protocol Reminder J-1 to ${email}...`);

    const emailData = {
        sender: {
            name: process.env.MAIL_FROM_NAME || "48 Heures de l'ASEGUIM",
            email: process.env.MAIL_FROM_ADDRESS || 'ahmedbangoura852@gmail.com'
        },
        to: [{ email, name }],
        subject: "Informations pratiques & Déroulé des travaux — 48H de l'ASEGUIM",
        htmlContent: `
<!DOCTYPE html>
<html lang="fr">
<head>
    <meta charset="utf-8">
    <meta name="viewport" content="width=device-width, initial-scale=1.0">
    <title>Informations pratiques & Déroulé des travaux — 48H de l'ASEGUIM</title>
    ${universalHeadStyles}
</head>
<body style="margin: 0; padding: 0; background-color: #F8F9FA; font-family: Arial, -apple-system, BlinkMacSystemFont, 'Segoe UI', Roboto, Helvetica, sans-serif; -webkit-font-smoothing: antialiased; color: #1F2937;">
    <table role="presentation" width="100%" cellpadding="0" cellspacing="0" border="0" style="background-color: #F8F9FA; margin: 0; padding: 24px 8px;">
        <tr>
            <td align="center">
                
                <table class="email-container" role="presentation" width="100%" cellpadding="0" cellspacing="0" border="0" style="max-width: 580px; width: 100%; background-color: #FFFFFF; border: 1px solid #E5E7EB; border-radius: 8px; overflow: hidden; box-shadow: 0 4px 16px rgba(0,0,0,0.03);">
                    
                    ${renderUniversalHeader()}

                    <tr>
                        <td class="content-padding" style="padding: 24px 20px;">
                            <div style="margin-bottom: 14px;">
                                <span style="font-size: 10px; font-weight: 800; color: #8C6D23; text-transform: uppercase; letter-spacing: 1px; background-color: #FEF9C3; border: 1px solid #FEF08A; padding: 4px 10px; border-radius: 4px; display: inline-block;">
                                    NOTE DU PROTOCOLE • VEILLE DU SOMMET (J-1)
                                </span>
                            </div>

                            <div class="mobile-title" style="font-size: 18px; font-weight: 800; color: #111827; margin-bottom: 16px; line-height: 1.3;">
                                Démarrage des travaux demain matin à la Faculté de Science Juridique de Mohammedia
                            </div>
                            <p style="margin: 0 0 16px; font-size: 15px; font-weight: 700; color: #111827;">
                                Madame, Monsieur ${name},
                            </p>

                            <p style="margin: 0 0 20px; font-size: 14.5px; line-height: 1.65; color: #374151;">
                                Nous vous informons que l'ouverture officielle et le démarrage des travaux des <b>48 Heures de l'ASEGUIM</b> auront lieu demain matin, <b>Vendredi 27 Novembre 2026 à 08h30 précises</b>, à la Faculté de Science Juridique de Mohammedia.
                            </p>

                            <div style="background-color: #F9FAFB; border-left: 3px solid #8C6D23; padding: 18px 22px; margin-bottom: 28px;">
                                <div style="font-size: 11px; font-weight: 800; text-transform: uppercase; letter-spacing: 1px; color: #8C6D23; margin-bottom: 6px;">
                                    MOT D'ORDRE DU PARRAIN DU SOMMET
                                </div>
                                <div style="font-style: italic; font-size: 14px; color: #1F2937; line-height: 1.55;">
                                    « Se former, revenir et réussir chez soi. L'apport des compétences de notre diaspora est le socle de la transformation durable de la Guinée. »
                                </div>
                                <div style="font-size: 11.5px; font-weight: 700; color: #4B5563; margin-top: 8px;">
                                    — M. Bakary DIABY, Parrain d'Honneur
                                </div>
                            </div>

                            <!-- PROGRAMME OFFICIEL DES DEUX JOURS -->
                            <div style="margin-bottom: 28px;">
                                <div style="font-size: 11px; font-weight: 800; text-transform: uppercase; letter-spacing: 1.5px; color: #111827; margin-bottom: 14px; border-bottom: 1.5px solid #111827; padding-bottom: 6px;">
                                    PROGRAMME OFFICIEL DU SOMMET — 27 &amp; 28 NOVEMBRE 2026
                                </div>

                                <!-- JOURNÉE 1 -->
                                <div style="background-color: #F9FAFB; border-left: 3px solid #044335; padding: 7px 12px; margin-bottom: 10px;">
                                    <span style="font-size: 11px; font-weight: 800; color: #044335; text-transform: uppercase; letter-spacing: 0.8px;">
                                        JOUR 1 — VENDREDI 27 NOVEMBRE • CONFÉRENCES &amp; DÉBATS STRATÉGIQUES
                                    </span>
                                </div>

                                <table width="100%" cellpadding="0" cellspacing="0" border="0" style="border-collapse: collapse; margin-bottom: 20px;">
                                    <tr style="border-bottom: 1px solid #E5E7EB;">
                                        <td style="padding: 10px 0; font-size: 12px; font-weight: 800; color: #044335; width: 75px;" valign="top">
                                            08H30
                                        </td>
                                        <td style="padding: 10px 0; font-size: 13px; color: #1F2937;" valign="top">
                                            <b>Accueil protocolaire &amp; Émargement</b><br>
                                            <span style="font-size: 11.5px; color: #6B7280;">Installation des délégations officielles et café d'accueil</span>
                                        </td>
                                    </tr>
                                    <tr style="border-bottom: 1px solid #E5E7EB;">
                                        <td style="padding: 10px 0; font-size: 12px; font-weight: 800; color: #044335; width: 75px;" valign="top">
                                            09H30
                                        </td>
                                        <td style="padding: 10px 0; font-size: 13px; color: #1F2937;" valign="top">
                                            <b>Panel 1 : « Comment réussir dans l'entrepreneuriat ? »</b><br>
                                            <span style="font-size: 11.5px; color: #6B7280;">Avec Bakary DIABY, Amadou KABA, Aïssata Lynn KABA, Djenedine KOUYATÉ, Dorah Aboubacar KOITA</span>
                                        </td>
                                    </tr>
                                    <tr style="border-bottom: 1px solid #E5E7EB;">
                                        <td style="padding: 10px 0; font-size: 12px; font-weight: 800; color: #044335; width: 75px;" valign="top">
                                            11H30
                                        </td>
                                        <td style="padding: 10px 0; font-size: 13px; color: #1F2937;" valign="top">
                                            <b>Panel 2 : « Simandou : quelles opportunités pour la diaspora ? »</b><br>
                                            <span style="font-size: 11.5px; color: #6B7280;">Avec MM. les Ministres Ismael NABÉ &amp; Faya François BOUROUNO</span>
                                        </td>
                                    </tr>
                                    <tr style="border-bottom: 1px solid #E5E7EB;">
                                        <td style="padding: 10px 0; font-size: 12px; font-weight: 800; color: #044335; width: 75px;" valign="top">
                                            13H30
                                        </td>
                                        <td style="padding: 10px 0; font-size: 13px; color: #1F2937;" valign="top">
                                            <b>Panel 3 : « Leadership au service de la gouvernance et de la refondation »</b><br>
                                            <span style="font-size: 11.5px; color: #6B7280;">Avec Hamidou SYLLA, Kaman Sadji DIALLO et Aly Damalaye CONDÉ</span>
                                        </td>
                                    </tr>
                                    <tr>
                                        <td style="padding: 10px 0; font-size: 12px; font-weight: 800; color: #044335; width: 75px;" valign="top">
                                            15H30
                                        </td>
                                        <td style="padding: 10px 0; font-size: 13px; color: #1F2937;" valign="top">
                                            <b>Sessions B2B &amp; Réseautage Professionnel</b><br>
                                            <span style="font-size: 11.5px; color: #6B7280;">Échanges bilatéraux entre chefs d'entreprises, cadres et étudiants</span>
                                        </td>
                                    </tr>
                                </table>

                                <!-- JOURNÉE 2 -->
                                <div style="background-color: #F9FAFB; border-left: 3px solid #8C6D23; padding: 7px 12px; margin-bottom: 10px;">
                                    <span style="font-size: 11px; font-weight: 800; color: #8C6D23; text-transform: uppercase; letter-spacing: 0.8px;">
                                        JOUR 2 — SAMEDI 28 NOVEMBRE • ACTION, SPORT &amp; CLÔTURE DE GALA
                                    </span>
                                </div>

                                <table width="100%" cellpadding="0" cellspacing="0" border="0" style="border-collapse: collapse;">
                                    <tr style="border-bottom: 1px solid #E5E7EB;">
                                        <td style="padding: 10px 0; font-size: 12px; font-weight: 800; color: #8C6D23; width: 75px;" valign="top">
                                            10H00
                                        </td>
                                        <td style="padding: 10px 0; font-size: 13px; color: #1F2937;" valign="top">
                                            <b>Pitch Diaspora Challenge</b><br>
                                            <span style="font-size: 11.5px; color: #6B7280;">10 finalistes en compétition devant un jury d'investisseurs (10 min pour convaincre)</span>
                                        </td>
                                    </tr>
                                    <tr style="border-bottom: 1px solid #E5E7EB;">
                                        <td style="padding: 10px 0; font-size: 12px; font-weight: 800; color: #8C6D23; width: 75px;" valign="top">
                                            16H00
                                        </td>
                                        <td style="padding: 10px 0; font-size: 13px; color: #1F2937;" valign="top">
                                            <b>Grande Finale de l'Unité ASEGUIM (Football)</b><br>
                                            <span style="font-size: 11.5px; color: #6B7280;">Tournoi inter-villes opposant les délégations de la diaspora estudiantine</span>
                                        </td>
                                    </tr>
                                    <tr>
                                        <td style="padding: 10px 0; font-size: 12px; font-weight: 800; color: #8C6D23; width: 75px;" valign="top">
                                            20H00
                                        </td>
                                        <td style="padding: 10px 0; font-size: 13px; color: #1F2937;" valign="top">
                                            <b>Dîner de Gala &amp; Cérémonie de Remise des Prix</b><br>
                                            <span style="font-size: 11.5px; color: #6B7280;">Remise des distinctions, récompenses du Pitch Challenge et clôture solennelle</span>
                                        </td>
                                    </tr>
                                </table>
                            </div>

                            <div style="background-color: #F3F4F6; border: 1px solid #E5E7EB; border-radius: 6px; padding: 14px 18px; margin-bottom: 24px;">
                                <div style="font-size: 10.5px; font-weight: 800; color: #111827; text-transform: uppercase; letter-spacing: 0.8px; margin-bottom: 3px;">
                                    DISPOSITION D'ACCÈS RAPIDE
                                </div>
                                <div style="font-size: 12.5px; color: #4B5563; line-height: 1.5;">
                                    Afin de bénéficier du coupe-file à l'arrivée, assurez-vous d'avoir téléchargé ou préparé votre badge officiel sur votre smartphone dès votre descente de véhicule.
                                </div>
                            </div>

                            <p style="margin: 0; font-size: 13.5px; color: #374151;">
                                Nous nous réjouissons de vous accueillir demain pour cette journée fondatrice.
                            </p>
                        </td>
                    </tr>

                    <tr>
                        <td style="padding: 18px 20px; background-color: #F9FAFB; border-top: 1px solid #E5E7EB; text-align: center;">
                            <div style="font-size: 10.5px; font-weight: 700; color: #6B7280; text-transform: uppercase; letter-spacing: 0.8px;">
                                Comité d'Organisation des 48H de l'ASEGUIM
                            </div>
                            <div style="font-size: 9.5px; color: #9CA3AF; margin-top: 4px;">
                                Faculté de Science Juridique de Mohammedia • Royaume du Maroc
                            </div>
                        </td>
                    </tr>

                </table>
            </td>
        </tr>
    </table>
</body>
</html>
        `
    };

    return await dispatchEmail(emailData);
};

/* ========================================================================== */
/* 3. NOTIFICATION D'OUVERTURE DES PORTES (JOUR J - MATIN)                   */
/* ========================================================================== */
const sendEncouragementEmail = async (email, name = 'Invité d\'Honneur') => {
    console.log(`[MAILER] Sending Jour-J Gate Opening Notice to ${email}...`);

    const emailData = {
        sender: {
            name: process.env.MAIL_FROM_NAME || "48 Heures de l'ASEGUIM",
            email: process.env.MAIL_FROM_ADDRESS || 'ahmedbangoura852@gmail.com'
        },
        to: [{ email, name }],
        subject: "Jour J • Ouverture des accès et émargement — 48H de l'ASEGUIM",
        htmlContent: `
<!DOCTYPE html>
<html lang="fr">
<head>
    <meta charset="utf-8">
    <meta name="viewport" content="width=device-width, initial-scale=1.0">
    <title>Jour J • Ouverture des accès et émargement — 48H de l'ASEGUIM</title>
    ${universalHeadStyles}
</head>
<body style="margin: 0; padding: 0; background-color: #F8F9FA; font-family: Arial, -apple-system, BlinkMacSystemFont, 'Segoe UI', Roboto, Helvetica, sans-serif; -webkit-font-smoothing: antialiased; color: #1F2937;">
    <table role="presentation" width="100%" cellpadding="0" cellspacing="0" border="0" style="background-color: #F8F9FA; margin: 0; padding: 24px 8px;">
        <tr>
            <td align="center">
                
                <table class="email-container" role="presentation" width="100%" cellpadding="0" cellspacing="0" border="0" style="max-width: 580px; width: 100%; background-color: #FFFFFF; border: 1px solid #E5E7EB; border-radius: 8px; overflow: hidden; box-shadow: 0 4px 16px rgba(0,0,0,0.03);">
                    
                    ${renderUniversalHeader()}

                    <tr>
                        <td class="content-padding" style="padding: 24px 20px;">
                            <div style="margin-bottom: 14px;">
                                <span style="font-size: 10px; font-weight: 800; color: #044335; text-transform: uppercase; letter-spacing: 1px; background-color: #ECFDF5; border: 1px solid #A7F3D0; padding: 4px 10px; border-radius: 4px; display: inline-block;">
                                    BULLETIN PROTOCOLAIRE • JOUR J EN DIRECT
                                </span>
                            </div>

                            <div class="mobile-title" style="font-size: 18px; font-weight: 800; color: #111827; margin-bottom: 16px; line-height: 1.3;">
                                Ouverture des portiques d'accueil &amp; émargement
                            </div>

                            <p style="margin: 0 0 14px; font-size: 15px; font-weight: 700; color: #111827;">
                                Bonjour ${name},
                            </p>

                            <p style="margin: 0 0 22px; font-size: 14px; line-height: 1.6; color: #374151;">
                                Le desk d'accueil protocolaire et les portiques d'émargement sont désormais officiellement ouverts. Le Bureau Exécutif de l'ASEGUIM a le plaisir de vous accueillir pour la première journée des <b>48 Heures de l'ASEGUIM 2026</b>.
                            </p>

                            <div style="border: 1.5px solid #111827; border-radius: 8px; padding: 20px 16px; text-align: center; background-color: #FFFFFF; margin-bottom: 22px;">
                                <div style="font-size: 10.5px; font-weight: 800; text-transform: uppercase; letter-spacing: 1.5px; color: #6B7280; margin-bottom: 4px;">
                                    VOTRE PASS D'ACCÈS IMMÉDIAT
                                </div>
                                <div style="font-size: 16px; font-weight: 900; color: #111827; margin-bottom: 14px; text-transform: uppercase;">
                                    ${name}
                                </div>

                                <div style="display: inline-block; padding: 10px; background: #FFFFFF; border: 1px solid #D1D5DB; border-radius: 6px; margin-bottom: 10px;">
                                    <img src="https://api.qrserver.com/v1/create-qr-code/?size=160x160&data=${encodeURIComponent(email)}&color=111827" width="140" height="140" alt="QR Code d'accès rapide" style="display: block; margin: 0 auto;" />
                                </div>

                                <div style="font-family: monospace; font-size: 11.5px; font-weight: 800; color: #111827; letter-spacing: 1.5px;">
                                    PASS NUMÉRIQUE VÉRIFIÉ
                                </div>
                                <div style="font-size: 9.5px; font-weight: 700; color: #044335; text-transform: uppercase; letter-spacing: 1px; margin-top: 4px;">
                                    PRÉSENTEZ CE QR CODE DIRECTEMENT AU COMMISSAIRE D'ACCUEIL
                                </div>
                            </div>

                            <div style="background-color: #F9FAFB; border: 1px solid #E5E7EB; border-radius: 6px; padding: 14px 16px; margin-bottom: 20px;">
                                <div style="font-size: 10px; font-weight: 800; text-transform: uppercase; color: #111827; letter-spacing: 0.8px; margin-bottom: 3px;">
                                    ASSISTANCE PROTOCOLAIRE SUR SITE
                                </div>
                                <div style="font-size: 12px; color: #4B5563; line-height: 1.5;">
                                    Pour toute orientation, stationnement ou demande particulière à votre arrivée à la Faculté de Science Juridique de Mohammedia, l'équipe protocolaire se tient à votre entière disposition au desk central ou par téléphone : <b>+212 6 78 28 30 23</b>.
                                </div>
                            </div>
                        </td>
                    </tr>

                    <tr>
                        <td style="padding: 18px 20px; background-color: #F9FAFB; border-top: 1px solid #E5E7EB; text-align: center;">
                            <div style="font-size: 10.5px; font-weight: 700; color: #6B7280; text-transform: uppercase; letter-spacing: 0.8px;">
                                Commissariat Général • 48H de l'ASEGUIM
                            </div>
                            <div style="font-size: 9.5px; color: #9CA3AF; margin-top: 4px;">
                                © 2026 ASEGUIM Mohammédia. Tous droits réservés.
                            </div>
                        </td>
                    </tr>

                </table>
            </td>
        </tr>
    </table>
</body>
</html>
        `
    };

    return await dispatchEmail(emailData);
};

/* ========================================================================== */
/* 4. REMERCIEMENTS & ACTES OFFICIELS (POST-ÉVÉNEMENT)                       */
/* ========================================================================== */
const sendFeedbackEmail = async (email, name = 'Participant') => {
    console.log(`[MAILER] Sending Post-Event White Book Notice to ${email}...`);

    const emailData = {
        sender: {
            name: process.env.MAIL_FROM_NAME || "48 Heures de l'ASEGUIM",
            email: process.env.MAIL_FROM_ADDRESS || 'ahmedbangoura852@gmail.com'
        },
        to: [{ email, name }],
        subject: "Actes officiels et clôture des 48 Heures de l'ASEGUIM Mohammédia 2026",
        htmlContent: `
<!DOCTYPE html>
<html lang="fr">
<head>
    <meta charset="utf-8">
    <meta name="viewport" content="width=device-width, initial-scale=1.0">
    <title>Actes officiels et clôture des 48 Heures de l'ASEGUIM Mohammédia 2026</title>
    ${universalHeadStyles}
</head>
<body style="margin: 0; padding: 0; background-color: #F8F9FA; font-family: Arial, -apple-system, BlinkMacSystemFont, 'Segoe UI', Roboto, Helvetica, sans-serif; -webkit-font-smoothing: antialiased; color: #1F2937;">
    <table role="presentation" width="100%" cellpadding="0" cellspacing="0" border="0" style="background-color: #F8F9FA; margin: 0; padding: 24px 8px;">
        <tr>
            <td align="center">
                
                <table class="email-container" role="presentation" width="100%" cellpadding="0" cellspacing="0" border="0" style="max-width: 580px; width: 100%; background-color: #FFFFFF; border: 1px solid #E5E7EB; border-radius: 8px; overflow: hidden; box-shadow: 0 4px 16px rgba(0,0,0,0.03);">
                    
                    ${renderUniversalHeader()}

                    <tr>
                        <td class="content-padding" style="padding: 24px 20px;">
                            <div style="margin-bottom: 14px;">
                                <span style="font-size: 10px; font-weight: 800; color: #1F2937; text-transform: uppercase; letter-spacing: 1px; background-color: #F1F5F9; border: 1px solid #CBD5E1; padding: 4px 10px; border-radius: 4px; display: inline-block;">
                                    CLÔTURE OFFICIELLE DU SOMMET • COMMUNIQUÉ
                                </span>
                            </div>

                            <div class="mobile-title" style="font-size: 18px; font-weight: 800; color: #111827; margin-bottom: 16px; line-height: 1.3;">
                                Actes du Sommet &amp; Perspectives Simandou 2040
                            </div>

                            <p style="margin: 0 0 14px; font-size: 15px; font-weight: 700; color: #111827;">
                                Madame, Monsieur ${name},
                            </p>

                            <p style="margin: 0 0 14px; font-size: 14px; line-height: 1.6; color: #374151;">
                                Au terme des deux journées de travaux, d'échanges et de délibérations des <b>48 Heures de l'ASEGUIM de Mohammédia</b>, le Bureau Exécutif tient à vous exprimer ses plus vifs remerciements pour votre participation et la pertinence de vos contributions.
                            </p>

                            <p style="margin: 0 0 22px; font-size: 14px; line-height: 1.6; color: #374151;">
                                Grâce à la mobilisation conjointe des cadres, entrepreneurs, partenaires institutionnels et étudiants, cette édition a constitué une tribune remarquable pour faire émerger des solutions concrètes pour le capital humain et l'intégration économique de notre diaspora.
                            </p>

                            <div style="background-color: #F9FAFB; border: 1px solid #E5E7EB; border-radius: 6px; padding: 20px 18px; margin-bottom: 24px;">
                                <div style="font-size: 10.5px; font-weight: 800; text-transform: uppercase; letter-spacing: 1.5px; color: #044335; margin-bottom: 8px;">
                                    LIVRE BLANC &amp; RÉSOLUTIONS DU SOMMET
                                </div>
                                <div style="font-size: 13px; color: #374151; line-height: 1.55; margin-bottom: 16px;">
                                    L'ensemble des résolutions adoptées lors des 3 tables rondes, la synthèse des orientations du projet Simandou 2040 ainsi que les présentations des lauréats du <i>Pitch Diaspora Challenge</i> ont été compilés dans le document officiel de synthèse.
                                </div>
                                <div style="text-align: center;">
                                    <a href="https://48h-aseguim.org/actes" target="_blank" style="display: inline-block; background-color: #044335; color: #FFFFFF; font-size: 13px; font-weight: 800; letter-spacing: 0.5px; text-decoration: none; padding: 12px 24px; border-radius: 6px;">
                                        Consulter les Actes Officiels
                                    </a>
                                </div>
                            </div>

                            <p style="margin: 0 0 10px; font-size: 13px; color: #374151; line-height: 1.5;">
                                En renouvelant nos remerciements pour votre engagement, nous vous prions d'agréer l'expression de nos salutations distinguées.
                            </p>
                            <p style="margin: 0; font-size: 13px; font-weight: 800; color: #111827;">
                                Le Bureau Exécutif • ASEGUIM Mohammédia
                            </p>
                        </td>
                    </tr>

                    <tr>
                        <td style="padding: 18px 20px; background-color: #F9FAFB; border-top: 1px solid #E5E7EB; text-align: center;">
                            <div style="font-size: 10.5px; font-weight: 700; color: #6B7280; text-transform: uppercase; letter-spacing: 0.8px;">
                                Association des Stagiaires, Étudiants et Diplômés Guinéens de Mohammédia
                            </div>
                            <div style="font-size: 9.5px; color: #9CA3AF; margin-top: 4px;">
                                www.48h-aseguim.org • contact@48h-aseguim.org
                            </div>
                        </td>
                    </tr>

                </table>
            </td>
        </tr>
    </table>
</body>
</html>
        `
    };

    return await dispatchEmail(emailData);
};

/* ========================================================================== */
/* IDENTIFIANTS STAFF / ADMIN (SOBRE & CORPORATE)                             */
/* ========================================================================== */
const sendTeamCredentialsEmail = async (recipientEmail, loginEmail, tempPassword) => {
    console.log(`[MAILER] Sending white executive team credentials to ${recipientEmail}...`);

    const emailData = {
        sender: {
            name: process.env.MAIL_FROM_NAME || "48 Heures de l'ASEGUIM",
            email: process.env.MAIL_FROM_ADDRESS || 'ahmedbangoura852@gmail.com'
        },
        to: [{ email: recipientEmail }],
        subject: "[PROTOCOLE & GESTION] Vos Identifiants d'Accès Espace Staff — ASEGUIM 2026",
        htmlContent: `
<!DOCTYPE html>
<html lang="fr">
<head>
    <meta charset="utf-8">
    <meta name="viewport" content="width=device-width, initial-scale=1.0">
    <title>Accès Équipe Staff • 48H ASEGUIM</title>
    ${universalHeadStyles}
</head>
<body style="margin: 0; padding: 0; background-color: #F8F9FA; font-family: Arial, -apple-system, BlinkMacSystemFont, 'Segoe UI', Roboto, Helvetica, sans-serif; -webkit-font-smoothing: antialiased; color: #1F2937;">
    <table role="presentation" width="100%" cellpadding="0" cellspacing="0" border="0" style="background-color: #F8F9FA; margin: 0; padding: 24px 8px;">
        <tr>
            <td align="center">
                <table class="email-container" role="presentation" width="100%" cellpadding="0" cellspacing="0" border="0" style="max-width: 580px; width: 100%; background-color: #FFFFFF; border: 1px solid #E5E7EB; border-radius: 8px; overflow: hidden; box-shadow: 0 4px 16px rgba(0,0,0,0.03);">
                    
                    ${renderUniversalHeader()}

                    <tr>
                        <td class="content-padding" style="padding: 24px 20px;">
                            <div style="margin-bottom: 14px;">
                                <span style="font-size: 10px; font-weight: 800; color: #044335; text-transform: uppercase; letter-spacing: 1px; background-color: #ECFDF5; border: 1px solid #A7F3D0; padding: 4px 10px; border-radius: 4px; display: inline-block;">
                                    ESPACE STAFF &amp; ADMINISTRATION
                                </span>
                            </div>

                            <div class="mobile-title" style="font-size: 18px; font-weight: 800; color: #111827; margin-bottom: 16px; line-height: 1.3;">
                                Vos identifiants d'opérateur officiel
                            </div>

                            <p style="margin: 0 0 16px; font-size: 14px; color: #374151; line-height: 1.6;">
                                Un compte d'opérateur officiel vous a été attribué pour la gestion des portiques, le contrôle d'accès et le suivi des accréditations des <b>48 Heures de l'ASEGUIM</b>.
                            </p>

                            <div style="background-color: #F9FAFB; border: 1px solid #E5E7EB; border-radius: 6px; padding: 18px 20px; margin-bottom: 22px;">
                                <div style="font-size: 10px; font-weight: 800; text-transform: uppercase; letter-spacing: 1px; color: #6B7280; margin-bottom: 4px;">
                                    IDENTIFIANT D'ACCÈS
                                </div>
                                <div style="font-size: 14.5px; font-weight: 700; color: #111827; margin-bottom: 14px; word-break: break-all;">
                                    ${loginEmail}
                                </div>

                                <div style="font-size: 10px; font-weight: 800; text-transform: uppercase; letter-spacing: 1px; color: #6B7280; margin-bottom: 4px;">
                                    MOT DE PASSE TEMPORAIRE
                                </div>
                                <div style="font-family: monospace; font-size: 16px; font-weight: 800; color: #044335; background: #FFFFFF; padding: 8px 14px; border-radius: 4px; display: inline-block; border: 1px solid #D1D5DB;">
                                    ${tempPassword}
                                </div>
                            </div>

                            <div style="text-align: center; margin: 20px 0;">
                                <a href="${process.env.FRONTEND_URL || 'http://localhost:5173'}/login" target="_blank" style="display: inline-block; background-color: #044335; color: #FFFFFF; font-size: 12.5px; font-weight: 800; letter-spacing: 0.5px; text-decoration: none; padding: 12px 24px; border-radius: 6px;">
                                    Accéder au Portail de Gestion
                                </a>
                            </div>
                        </td>
                    </tr>

                    <tr>
                        <td style="padding: 16px 20px; background-color: #F9FAFB; border-top: 1px solid #E5E7EB; text-align: center; font-size: 9.5px; color: #9CA3AF;">
                            © 2026 Direction Technique • ASEGUIM Mohammédia.
                        </td>
                    </tr>

                </table>
            </td>
        </tr>
    </table>
</body>
</html>
        `
    };

    return await dispatchEmail(emailData);
};

/* ========================================================================== */
/* 5. CODE DE SÉCURITÉ / OTP (AUTHENTIFICATION TEMPORAIRE)                   */
/* ========================================================================== */
const sendOTPEmail = async (email, otp) => {
    console.log(`[MAILER] Sending White Executive Security OTP Code to ${email}...`);

    const html = `
<!DOCTYPE html>
<html lang="fr">
<head>
    <meta charset="UTF-8">
    <meta name="viewport" content="width=device-width, initial-scale=1.0">
    <title>Code de sécurité — 48 Heures de l'ASEGUIM</title>
    ${universalHeadStyles}
</head>
<body style="margin: 0; padding: 0; background-color: #F8F9FA; font-family: -apple-system, BlinkMacSystemFont, 'Segoe UI', Roboto, 'Helvetica Neue', Arial, sans-serif; color: #1F2937; -webkit-font-smoothing: antialiased; line-height: 1.6;">

    <table width="100%" cellpadding="0" cellspacing="0" border="0" style="background-color: #F8F9FA; padding: 24px 8px;">
        <tr>
            <td align="center">
                
                <table class="email-container" width="100%" cellpadding="0" cellspacing="0" border="0" style="max-width: 580px; width: 100%; background-color: #FFFFFF; border: 1px solid #E5E7EB; border-radius: 8px; overflow: hidden; box-shadow: 0 4px 16px rgba(0,0,0,0.03); text-align: left;">
                    
                    ${renderUniversalHeader()}

                    <!-- CORPS DU MESSAGE -->
                    <tr>
                        <td class="content-padding" style="padding: 24px 20px;">
                            <div style="margin-bottom: 14px;">
                                <span style="font-size: 10px; font-weight: 800; color: #044335; text-transform: uppercase; letter-spacing: 1px; background-color: #ECFDF5; border: 1px solid #A7F3D0; padding: 4px 10px; border-radius: 4px; display: inline-block;">
                                    SÉCURITÉ NUMÉRIQUE • AUTHENTIFICATION OTP
                                </span>
                            </div>

                            <div class="mobile-title" style="font-size: 18px; font-weight: 800; color: #111827; margin-bottom: 16px; line-height: 1.3;">
                                Code d'authentification temporaire
                            </div>
                            
                            <div style="font-size: 14px; color: #374151; line-height: 1.6; margin-bottom: 22px;">
                                Une requête d'accès ou de réinitialisation sécurisée a été initiée pour votre compte sur la plateforme officielle du Sommet des <strong>48 Heures de l'ASEGUIM de Mohammédia</strong>.
                            </div>

                            <!-- CARTOUCHE DU CODE OTP -->
                            <div style="background-color: #F9FAFB; border: 1.5px solid #E5E7EB; border-radius: 8px; padding: 22px 16px; text-align: center; margin: 0 0 24px;">
                                <div style="font-size: 10px; font-weight: 800; text-transform: uppercase; letter-spacing: 1.5px; color: #6B7280; margin-bottom: 10px;">
                                    VOTRE CODE DE VÉRIFICATION
                                </div>
                                <div class="mobile-otp-code" style="font-family: 'Courier New', Courier, monospace, sans-serif; font-size: 32px; font-weight: 900; color: #044335; letter-spacing: 8px; margin-left: 8px; padding: 6px 0;">
                                    ${otp}
                                </div>
                                <div style="font-size: 11px; font-weight: 600; color: #9CA3AF; margin-top: 8px;">
                                    Ce code est confidentiel et expire dans <strong style="color: #4B5563;">2 minutes</strong>.
                                </div>
                            </div>

                            <div style="background-color: #FFFBEB; border-left: 3px solid #F59E0B; padding: 14px 16px; font-size: 12px; color: #92400E; line-height: 1.5; margin-bottom: 22px;">
                                <strong>Consigne de sécurité :</strong> Le personnel de l'ASEGUIM et les administrateurs ne vous demanderont jamais votre code. Ne le communiquez à aucun tiers.
                            </div>

                            <div style="font-size: 13px; color: #4B5563; line-height: 1.55; margin-bottom: 22px;">
                                Si vous n'êtes pas à l'origine de cette demande, vous pouvez ignorer cet email en toute sérénité. Vos accès restent parfaitement protégés.
                            </div>

                            <div style="border-top: 1px solid #E5E7EB; padding-top: 18px; font-size: 13px; color: #4B5563;">
                                Cordialement,<br>
                                <strong style="color: #111827;">Direction Technique &amp; Sécurité Numérique</strong><br>
                                48 Heures de l'ASEGUIM Mohammédia 2026
                            </div>

                        </td>
                    </tr>

                    <!-- PIED DU MAIL -->
                    <tr>
                        <td style="padding: 18px 20px; background-color: #F9FAFB; border-top: 1px solid #E5E7EB; text-align: center;">
                            <div style="font-size: 10.5px; font-weight: 700; color: #6B7280; text-transform: uppercase; letter-spacing: 0.8px;">
                                48 Heures de l'ASEGUIM Mohammédia • Édition 2026 • Faculté de Science Juridique de Mohammedia
                            </div>
                            <div style="font-size: 9.5px; color: #9CA3AF; margin-top: 5px;">
                                Message automatique sécurisé généré par la plateforme officielle des 48H de l'ASEGUIM.
                            </div>
                        </td>
                    </tr>

                </table>
            </td>
        </tr>
    </table>
</body>
</html>
    `;

    return await dispatchEmail({
        sender: { name: process.env.MAIL_FROM_NAME, email: process.env.MAIL_FROM_ADDRESS },
        to: [{ email }],
        subject: `[SÉCURITÉ] Code d'authentification temporaire — 48 Heures de l'ASEGUIM`,
        htmlContent: html
    });
};

const sendPaymentConfirmationEmail = async (participant) => {
    return await sendConfirmationEmail(participant);
};

const sendProgramEmail = async (email, name) => {
    return await sendReminderEmail(email, name);
};

module.exports = {
    sendConfirmationEmail,
    sendOTPEmail,
    sendReminderEmail,
    sendTeamCredentialsEmail,
    sendPaymentConfirmationEmail,
    sendProgramEmail,
    sendFeedbackEmail,
    sendEncouragementEmail
};
