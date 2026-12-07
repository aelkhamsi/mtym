import { sqliteAdapter } from '@payloadcms/db-sqlite'
import { nodemailerAdapter } from '@payloadcms/email-nodemailer'
import { lexicalEditor } from '@payloadcms/richtext-lexical'
import { s3Storage } from '@payloadcms/storage-s3'
import path from 'path'
import { buildConfig, type CollectionConfig, type Plugin } from 'payload'
import { fileURLToPath } from 'url'
import sharp from 'sharp'

import { Users } from './collections/Users'
import { Media } from './collections/Media'
import { Faq } from './collections/Faq'
import { FaqCategories } from './collections/FaqCategories'
import { Organizers } from './collections/Organizers'
import { OrganizerCategories } from './collections/OrganizerCategories'
import { OrganizerPhotos } from './collections/OrganizerPhotos'
import { Partners } from './collections/Partners'
import { PartnerCategories } from './collections/PartnerCategories'
import { PartnerLogos } from './collections/PartnerLogos'

const filename = fileURLToPath(import.meta.url)
const dirname = path.dirname(filename)
const storagePlugins: Plugin[] = process.env.MINIO_ENDPOINT
  ? [
      s3Storage({
        collections: {
          media: { prefix: 'media', disablePayloadAccessControl: true },
          'organizer-photos': { prefix: 'organizer-photos', disablePayloadAccessControl: true },
          'partner-logos': { prefix: 'partner-logos', disablePayloadAccessControl: true },
        },
        bucket: process.env.MINIO_BUCKET_NAME || '',
        config: {
          endpoint: process.env.MINIO_ENDPOINT,
          region: process.env.MINIO_REGION || 'us-east-1',
          forcePathStyle: true, // required for MinIO
          credentials: {
            accessKeyId: process.env.MINIO_ROOT_USER || '',
            secretAccessKey: process.env.MINIO_ROOT_PASSWORD || '',
          },
        },
      }),
    ]
  : []

// Send transactional emails (password resets, verification) through ZeptoMail's
// SMTP relay. ZeptoMail authenticates with the literal user `emailapikey` and a
// send-mail token as the password. When SMTP_PASSWORD is unset (local dev),
// `email` stays undefined and Payload logs emails to the console instead.
const emailAdapter = process.env.SMTP_PASSWORD
  ? nodemailerAdapter({
      defaultFromAddress: process.env.SMTP_FROM_ADDRESS || 'noreply@mail.mathmaroc.org',
      defaultFromName: process.env.SMTP_FROM_NAME || 'MTYM',
      transportOptions: {
        host: process.env.SMTP_HOST || 'smtp.zeptomail.com',
        port: Number(process.env.SMTP_PORT) || 587,
        secure: Number(process.env.SMTP_PORT) === 465,
        // On 587 the token travels in an AUTH command, so refuse to send at all
        // rather than fall back to plaintext if STARTTLS isn't offered.
        requireTLS: true,
        auth: {
          user: process.env.SMTP_USER || 'emailapikey',
          pass: process.env.SMTP_PASSWORD,
        },
      },
    })
  : undefined

export default buildConfig({
  serverURL: process.env.NEXT_PUBLIC_SERVER_URL || '',
  admin: {
    user: Users.slug,
    importMap: {
      baseDir: path.resolve(dirname),
    },
    components: {
      providers: ['@/app/(payload)/components/JuryPageAccess'],
      graphics: {
        Logo: '@/app/components/Logo#Logo',
        Icon: '@/app/components/Logo#Icon',
      },
      views: {
        applicationDetail: {
          Component: '@/app/(payload)/views/applications/[id]/index.tsx',
          path: '/applications/:id',
        },
        applications: {
          Component: '@/app/(payload)/views/applications/index.tsx',
          path: '/applications'
        },
        teams: {
          Component: '@/app/(payload)/views/teams/index.tsx',
          path: '/teams'
        },
        users: {
          Component: '@/app/(payload)/views/users/index.tsx',
          path: '/users'
        },
        participantDetails: {
          Component: '@/app/(payload)/views/participant-details/index.tsx',
          path: '/participant-details'
        },
      },
      beforeNavLinks: [
        {path: '@/app/(payload)/components/CustomNavLinks'}
      ],
    },
    meta: {
      icons: [{ url: '/images/logos/mtym_square.svg', type: 'image/svg+xml' }],
    },
  },
  collections: [
    Users,
    Media,
    Faq,
    FaqCategories,
    Organizers,
    OrganizerCategories,
    OrganizerPhotos,
    Partners,
    PartnerCategories,
    PartnerLogos,
  ].map((collection): CollectionConfig => ({
    ...collection,
    admin: {
      ...collection.admin,
      hidden: (args) => args.user?.jury === true || (
        typeof collection.admin?.hidden === 'function'
          ? collection.admin.hidden(args)
          : collection.admin?.hidden === true
      ),
    },
  })),
  editor: lexicalEditor(),
  email: emailAdapter,
  secret: process.env.PAYLOAD_SECRET || '',
  typescript: {
    outputFile: path.resolve(dirname, 'payload-types.ts'),
  },
  db: sqliteAdapter({
    client: {
      url: process.env.DATABASE_URL || '',
    },
  }),
  sharp,
  plugins: [...storagePlugins],
})
