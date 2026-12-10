import * as migration_20261123_102548_initial from './20261123_102548_initial';
import * as migration_20261125_041332_inquiries from './20261125_041332_inquiries';
import * as migration_20261125_043957_insights from './20261125_043957_insights';
import * as migration_20261125_080132_inquiry_hubspot from './20261125_080132_inquiry_hubspot';
import * as migration_20261125_081626_inquiry_services from './20261125_081626_inquiry_services';
import * as migration_20261126_023131_drafts_mcp from './20261126_023131_drafts_mcp';
import * as migration_20261126_093154_insight_cover_media_card from './20261126_093154_insight_cover_media_card';
import * as migration_20261127_081851_insight_section_no_default from './20261127_081851_insight_section_no_default';
import * as migration_20261127_101523_reports_and_document_requests from './20261127_101523_reports_and_document_requests';
import * as migration_20261202_085215_insight_category_topic from './20261202_085215_insight_category_topic';
import * as migration_20261203_044522_mcp_find_media from './20261203_044522_mcp_find_media';
import * as migration_20261209_040000_mcp_publish_direct from './20261209_040000_mcp_publish_direct';
import * as migration_20261210_060000_bulletins_from_3_nov from './20261210_060000_bulletins_from_3_nov';
import * as migration_20261210_075122_jobs from './20261210_075122_jobs';
import * as migration_20261210_092358_recruiter_role from './20261210_092358_recruiter_role';

export const migrations = [
  {
    up: migration_20261123_102548_initial.up,
    down: migration_20261123_102548_initial.down,
    name: '20261123_102548_initial',
  },
  {
    up: migration_20261125_041332_inquiries.up,
    down: migration_20261125_041332_inquiries.down,
    name: '20261125_041332_inquiries',
  },
  {
    up: migration_20261125_043957_insights.up,
    down: migration_20261125_043957_insights.down,
    name: '20261125_043957_insights',
  },
  {
    up: migration_20261125_080132_inquiry_hubspot.up,
    down: migration_20261125_080132_inquiry_hubspot.down,
    name: '20261125_080132_inquiry_hubspot',
  },
  {
    up: migration_20261125_081626_inquiry_services.up,
    down: migration_20261125_081626_inquiry_services.down,
    name: '20261125_081626_inquiry_services',
  },
  {
    up: migration_20261126_023131_drafts_mcp.up,
    down: migration_20261126_023131_drafts_mcp.down,
    name: '20261126_023131_drafts_mcp',
  },
  {
    up: migration_20261126_093154_insight_cover_media_card.up,
    down: migration_20261126_093154_insight_cover_media_card.down,
    name: '20261126_093154_insight_cover_media_card',
  },
  {
    up: migration_20261127_081851_insight_section_no_default.up,
    down: migration_20261127_081851_insight_section_no_default.down,
    name: '20261127_081851_insight_section_no_default',
  },
  {
    up: migration_20261127_101523_reports_and_document_requests.up,
    down: migration_20261127_101523_reports_and_document_requests.down,
    name: '20261127_101523_reports_and_document_requests',
  },
  {
    up: migration_20261202_085215_insight_category_topic.up,
    down: migration_20261202_085215_insight_category_topic.down,
    name: '20261202_085215_insight_category_topic',
  },
  {
    up: migration_20261203_044522_mcp_find_media.up,
    down: migration_20261203_044522_mcp_find_media.down,
    name: '20261203_044522_mcp_find_media',
  },
  {
    up: migration_20261209_040000_mcp_publish_direct.up,
    down: migration_20261209_040000_mcp_publish_direct.down,
    name: '20261209_040000_mcp_publish_direct',
  },
  {
    up: migration_20261210_060000_bulletins_from_3_nov.up,
    down: migration_20261210_060000_bulletins_from_3_nov.down,
    name: '20261210_060000_bulletins_from_3_nov',
  },
  {
    up: migration_20261210_075122_jobs.up,
    down: migration_20261210_075122_jobs.down,
    name: '20261210_075122_jobs',
  },
  {
    up: migration_20261210_092358_recruiter_role.up,
    down: migration_20261210_092358_recruiter_role.down,
    name: '20261210_092358_recruiter_role'
  },
];
