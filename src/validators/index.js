const { z } = require('zod')
const { SERVICE_POINT_TYPES } = require('../models/servicePoint')
const { USER_ROLES } = require('../models/user')
const { TICKET_SOURCES } = require('../models/ticket')
const { EVENT_TYPES } = require('../models/ticketEvent')
const { NUMBER_STYLES, TTS_ENGINES } = require('../models/setting')

const isDigit = (char) => char >= '0' && char <= '9'
const isLowerLetter = (char) => char >= 'a' && char <= 'z'
const isUpperLetter = (char) => char >= 'A' && char <= 'Z'

// 0812-3456 7890 / +62812... / 62812... semuanya disimpan sebagai 62812... (siap untuk wa.me).
function normalizePhone(value) {
  const compact = value.trim().replaceAll(' ', '').replaceAll('-', '')
  if (compact.startsWith('+')) return compact.slice(1)
  if (compact.startsWith('0')) return `62${compact.slice(1)}`
  return compact
}

const id = z.coerce.number().int().positive()
const time = z.iso.time({ precision: -1 }).nullable()

const phone = z
  .string()
  .transform(normalizePhone)
  .refine((value) => [...value].every(isDigit) && value.length >= 10 && value.length <= 15, 'Nomor HP tidak valid')

const formField = z.object({
  key: z
    .string()
    .trim()
    .min(1)
    .refine((value) => [...value].every((char) => isLowerLetter(char) || isDigit(char) || char === '_'), {
      message: 'Key hanya boleh huruf kecil, angka, dan underscore',
    }),
  label: z.string().trim().min(1),
  type: z.enum(['text', 'number', 'select']),
  required: z.boolean().default(false),
  options: z.array(z.string().trim().min(1)).optional(),
})

const login = z.object({
  username: z.string().trim().min(1),
  password: z.string().min(1),
})

// Field dipisah dari default-nya karena zod tetap mengisi default di skema .partial().
// Kalau tidak dipisah, PATCH tanpa isActive akan mengaktifkan ulang data yang sudah dinonaktifkan.
const userFields = {
  name: z.string().trim().min(1),
  username: z.string().trim().toLowerCase().min(3),
  password: z.string().min(6, 'Password minimal 6 karakter'),
  role: z.enum(USER_ROLES),
  isActive: z.boolean(),
}

const createUser = z.object({ ...userFields, role: userFields.role.default('operator') }).omit({ isActive: true })
const updateUser = z.object(userFields).partial()

const serviceFields = {
  prefix: z
    .string()
    .trim()
    .toUpperCase()
    .min(1)
    .max(3)
    .refine((value) => [...value].every(isUpperLetter), 'Prefix hanya boleh huruf A-Z')
    .refine((value) => !value.includes('O') && !value.includes('I'), 'Hindari huruf O dan I karena mirip angka 0 dan 1'),
  name: z.string().trim().min(1),
  isActive: z.boolean(),
  openAt: time.optional(),
  closeAt: time.optional(),
  dailyQuota: z.number().int().positive().nullable().optional(),
  formFields: z
    .array(formField)
    .refine((fields) => fields.every((field) => field.type !== 'select' || field.options?.length), {
      message: 'Field bertipe select wajib punya options',
    }),
}

const createService = z.object({
  ...serviceFields,
  isActive: serviceFields.isActive.default(true),
  formFields: serviceFields.formFields.default([]),
})
const updateService = z.object(serviceFields).partial()

const servicePointFields = {
  name: z.string().trim().min(1),
  type: z.enum(SERVICE_POINT_TYPES),
  capacity: z.number().int().positive().nullable().optional(),
  isActive: z.boolean(),
  serviceIds: z.array(id),
}

const createServicePoint = z.object({
  ...servicePointFields,
  type: servicePointFields.type.default('counter'),
  isActive: servicePointFields.isActive.default(true),
  serviceIds: servicePointFields.serviceIds.default([]),
})
const updateServicePoint = z.object(servicePointFields).partial()

const createTicket = z
  .object({
    serviceId: id,
    source: z.enum(TICKET_SOURCES).optional(),
    number: z.number().int().positive().optional(),
    customerName: z.string().trim().min(1).optional(),
    customerPhone: phone.optional(),
    attributes: z.record(z.string(), z.unknown()).default({}),
  })
  .refine((data) => data.source !== 'card' || data.number, {
    message: 'Nomor kartu wajib diisi untuk sumber "card"',
    path: ['number'],
  })

const transferTicket = z.object({ serviceId: id })
const callTicket = z.object({ servicePointId: id })

const listTickets = z.object({
  date: z.iso.date().optional(),
  status: z.enum(['waiting', 'called', 'serving', 'done', 'skipped', 'transferred']).optional(),
  serviceId: id.optional(),
  servicePointId: id.optional(),
  // current = hanya tiket sejak reset antrian terakhir di layanannya.
  session: z.enum(['current']).optional(),
  limit: z.coerce.number().int().min(1).max(500).default(100),
})

const webhookEvent = z.enum(['*', ...EVENT_TYPES])

const webhookFields = {
  url: z
    .url()
    .refine((value) => ['http:', 'https:'].includes(new URL(value).protocol), 'URL harus http atau https'),
  events: z.array(webhookEvent).min(1),
  isActive: z.boolean(),
}

const createWebhook = z.object({
  ...webhookFields,
  events: webhookFields.events.default(['*']),
  isActive: webhookFields.isActive.default(true),
})
const updateWebhook = z.object(webhookFields).partial()

const updateSettings = z
  .object({
    businessName: z.string().trim().min(1),
    logoUrl: z.url().nullable(),
    ttsEngine: z.enum(TTS_ENGINES),
    ttsPiperVoice: z.string().trim().min(1).nullable(),
    ttsVoice: z.string().trim().min(2),
    ttsTemplate: z.string().trim().min(1),
    ttsNumberStyle: z.enum(NUMBER_STYLES),
    printerWidth: z.union([z.literal(58), z.literal(80)]),
  })
  .partial()
  .strict()

// Kode tiket berbentuk PREFIX-NOMOR, misalnya A-012 atau LAB-004.
function isTicketCode(value) {
  const parts = value.split('-')
  if (parts.length !== 2) return false
  const [prefix, number] = parts
  return prefix.length >= 1 && [...prefix].every(isUpperLetter) && number.length >= 1 && [...number].every(isDigit)
}

const announcementQuery = z.object({
  code: z.string().trim().max(12).refine(isTicketCode, 'Kode tiket tidak valid'),
  servicePoint: z.string().trim().min(1).max(100),
})

const ttsPreview = z
  .object({
    engine: z.enum(TTS_ENGINES),
    template: z.string().trim().min(1).max(300),
    code: announcementQuery.shape.code,
    servicePoint: announcementQuery.shape.servicePoint,
    voice: z.string().trim().min(1).nullable().optional(),
    numberStyle: z.enum(NUMBER_STYLES).optional(),
  })
  .strict()

module.exports = {
  login,
  createUser,
  updateUser,
  createService,
  updateService,
  createServicePoint,
  updateServicePoint,
  createTicket,
  transferTicket,
  callTicket,
  listTickets,
  createWebhook,
  updateWebhook,
  updateSettings,
  announcementQuery,
  ttsPreview,
}
