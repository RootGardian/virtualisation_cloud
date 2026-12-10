const { z } = require('zod');

// Helper for string sanitization (basic)
const cleanString = (val) => typeof val === 'string' ? val.trim() : val;

// Schema for Login
const loginSchema = z.object({
    email: z.string().email('Format email invalide').transform(cleanString),
    password: z.string().min(1, 'Mot de passe requis')
});

// Schema for Participant Registration (No Companions)
const registrationSchema = z.object({
    nom: z.string().min(2, 'Nom trop court').max(50).transform(cleanString),
    prenom: z.string().min(2, 'Prénom trop court').max(50).transform(cleanString),
    email: z.string().email('Format email invalide').transform(cleanString),
    telephone: z.string().min(8, 'Numéro de téléphone invalide').max(20).transform(cleanString),
    entreprise: z.string().max(100).optional().nullable().transform(cleanString),
    poste: z.string().max(100).optional().nullable().transform(cleanString),
    secteurs: z.string().max(200).optional().nullable().transform(cleanString),
    categorie_badge: z.string().min(1, 'Catégorie requise').transform(cleanString),
    payment_method: z.string().optional().nullable().transform(cleanString),
    transaction_id: z.string().optional().nullable().transform(cleanString),
    formula: z.string().optional().nullable().transform(cleanString),
    amount: z.union([z.string(), z.number()]).optional().nullable(),
    registration_status: z.string().optional().nullable(),
    round_table: z.string().optional().nullable().transform(cleanString)
}).strict();

// Schema for lookup
const lookupSchema = z.object({
    email: z.string().email('Format email invalide').optional().or(z.literal('')),
    telephone: z.string().min(8, 'Numéro de téléphone invalide').optional().or(z.literal(''))
}).refine(data => data.email || data.telephone, {
    message: "Veuillez fournir un email ou un numéro de téléphone"
});

// OTP schemas
const otpRequestSchema = z.object({
    email: z.string().email('Format email invalide').transform(cleanString)
});

const otpVerifySchema = z.object({
    email: z.string().email('Format email invalide').transform(cleanString),
    code: z.string().length(6, 'Le code doit contenir 6 chiffres')
});

// 2FA schemas
const twoFactorVerifySchema = z.object({
    code: z.string().min(6, 'Le code doit contenir au moins 6 chiffres').max(8)
});

const twoFactorAuthenticateSchema = z.object({
    code: z.string().min(6, 'Le code doit contenir au moins 6 chiffres').max(8),
    mfaToken: z.string().min(1, 'Jeton MFA requis')
});

// Schema for Staff/Admin creation
const userCreateSchema = z.object({
    name: z.string().min(2, 'Nom trop court').max(50).transform(cleanString),
    email: z.string().email('Format email invalide').transform(cleanString),
    password: z.string().min(6, 'Le mot de passe doit faire au moins 6 caractères')
});

// Schema for Password Change
const changePasswordSchema = z.object({
    oldPassword: z.string().min(1, 'Ancien mot de passe requis'),
    newPassword: z.string().min(6, 'Le nouveau mot de passe doit faire au moins 6 caractères'),
    confirmPassword: z.string()
}).refine((data) => data.newPassword === data.confirmPassword, {
    message: "Les mots de passe ne correspondent pas",
    path: ["confirmPassword"],
});

// Schema for Admin Resetting User Password
const passwordResetSchema = z.object({
    userId: z.number(),
    role: z.enum(['admin', 'staff']),
    newPassword: z.string().min(6, 'Le mot de passe doit faire au moins 6 caractères')
});

module.exports = {
    loginSchema,
    registrationSchema,
    lookupSchema,
    otpRequestSchema,
    otpVerifySchema,
    userCreateSchema,
    changePasswordSchema,
    passwordResetSchema,
    twoFactorVerifySchema,
    twoFactorAuthenticateSchema
};
