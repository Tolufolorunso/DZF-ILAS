import mongoose, { Document, Model, Schema } from 'mongoose';

export type PublicPageDefaultMode = 'all_time' | 'year';
export type PublicPageLayoutMode = 'summary' | 'full' | 'both';

export interface IPublicPageSections {
  executiveKpis: boolean;
  patrons: boolean;
  hiddenPatrons: boolean;
  cohorts: boolean;
  removedCohortStudents: boolean;
  legacyCohorts: boolean;
  weeklyLiteracy: boolean;
  catalogAndInventory: boolean;
  circulation: boolean;
  summariesAndTopReaders: boolean;
  certificates: boolean;
  competitions: boolean;
  transcommAndEvents: boolean;
  staffAndGovernance: boolean;
}

export interface IPublicPageHiddenFlags {
  includeDeletedPatrons: boolean;
  includeInactivePatrons: boolean;
  includeRemovedCohortStudents: boolean;
  includeInactiveCohortStudents: boolean;
  includeLegacyCohorts: boolean;
  includeRevokedCertificates: boolean;
  includeArchivedTasks: boolean;
  includeUndoneDailyActions: boolean;
  includeLegacyItdRegistrations: boolean;
}

export interface IPublicPageConfig {
  _id: mongoose.Types.ObjectId;
  slug: string;
  title: string;
  subtitle: string;
  enabled: boolean;
  isBuiltIn: boolean;
  defaultMode: PublicPageDefaultMode;
  defaultYear: number;
  allowVisitorPeriodSwitch: boolean;
  layoutMode: PublicPageLayoutMode;
  sections: IPublicPageSections;
  hiddenRecordFlags: IPublicPageHiddenFlags;
  showAggregateStats: boolean;
  showIndividualRecords: boolean;
  updatedBy: string;
  createdAt: Date;
  updatedAt: Date;
}

export interface IPublicPageConfigDocument
  extends Omit<IPublicPageConfig, '_id'>,
    Document {}

const SectionsSchema = new Schema<IPublicPageSections>(
  {
    executiveKpis: { type: Boolean, default: true },
    patrons: { type: Boolean, default: true },
    hiddenPatrons: { type: Boolean, default: true },
    cohorts: { type: Boolean, default: true },
    removedCohortStudents: { type: Boolean, default: true },
    legacyCohorts: { type: Boolean, default: true },
    weeklyLiteracy: { type: Boolean, default: true },
    catalogAndInventory: { type: Boolean, default: true },
    circulation: { type: Boolean, default: true },
    summariesAndTopReaders: { type: Boolean, default: true },
    certificates: { type: Boolean, default: true },
    competitions: { type: Boolean, default: true },
    transcommAndEvents: { type: Boolean, default: true },
    staffAndGovernance: { type: Boolean, default: true },
  },
  { _id: false }
);

const HiddenFlagsSchema = new Schema<IPublicPageHiddenFlags>(
  {
    includeDeletedPatrons: { type: Boolean, default: true },
    includeInactivePatrons: { type: Boolean, default: true },
    includeRemovedCohortStudents: { type: Boolean, default: true },
    includeInactiveCohortStudents: { type: Boolean, default: true },
    includeLegacyCohorts: { type: Boolean, default: true },
    includeRevokedCertificates: { type: Boolean, default: true },
    includeArchivedTasks: { type: Boolean, default: true },
    includeUndoneDailyActions: { type: Boolean, default: true },
    includeLegacyItdRegistrations: { type: Boolean, default: true },
  },
  { _id: false }
);

const PublicPageConfigSchema = new Schema<IPublicPageConfigDocument>(
  {
    slug: {
      type: String,
      required: [true, 'Page slug is required'],
      unique: true,
      trim: true,
      lowercase: true,
      match: [/^[a-z0-9]+(?:-[a-z0-9]+)*$/, 'Slug must be lowercase kebab-case letters/digits'],
    },
    title: {
      type: String,
      required: [true, 'Page title is required'],
      trim: true,
    },
    subtitle: {
      type: String,
      default: '',
      trim: true,
    },
    enabled: {
      type: Boolean,
      default: true,
      index: true,
    },
    isBuiltIn: {
      type: Boolean,
      default: false,
    },
    defaultMode: {
      type: String,
      enum: ['all_time', 'year'],
      default: 'all_time',
    },
    defaultYear: {
      type: Number,
      default: () => new Date().getFullYear(),
    },
    allowVisitorPeriodSwitch: {
      type: Boolean,
      default: true,
    },
    layoutMode: {
      type: String,
      enum: ['summary', 'full', 'both'],
      default: 'both',
    },
    sections: {
      type: SectionsSchema,
      default: () => ({}),
    },
    hiddenRecordFlags: {
      type: HiddenFlagsSchema,
      default: () => ({}),
    },
    showAggregateStats: {
      type: Boolean,
      default: true,
    },
    showIndividualRecords: {
      type: Boolean,
      default: true,
    },
    updatedBy: {
      type: String,
      default: 'system',
      trim: true,
    },
  },
  {
    timestamps: true,
  }
);

export const PublicPageConfig: Model<IPublicPageConfigDocument> =
  mongoose.models.PublicPageConfig ||
  mongoose.model<IPublicPageConfigDocument>('PublicPageConfig', PublicPageConfigSchema);

export default PublicPageConfig;
