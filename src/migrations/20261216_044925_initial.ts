import { MigrateUpArgs, MigrateDownArgs, sql } from '@payloadcms/db-sqlite'

export async function up({ db, payload, req }: MigrateUpArgs): Promise<void> {
  await db.run(sql`CREATE TABLE \`media\` (
  	\`id\` integer PRIMARY KEY NOT NULL,
  	\`alt\` text,
  	\`identifiable_child\` text,
  	\`parent_permission\` integer DEFAULT false,
  	\`updated_at\` text DEFAULT (strftime('%Y-%m-%dT%H:%M:%fZ', 'now')) NOT NULL,
  	\`created_at\` text DEFAULT (strftime('%Y-%m-%dT%H:%M:%fZ', 'now')) NOT NULL,
  	\`_status\` text DEFAULT 'draft',
  	\`url\` text,
  	\`thumbnail_u_r_l\` text,
  	\`filename\` text,
  	\`mime_type\` text,
  	\`filesize\` numeric,
  	\`width\` numeric,
  	\`height\` numeric,
  	\`focal_x\` numeric,
  	\`focal_y\` numeric,
  	\`sizes_w480_url\` text,
  	\`sizes_w480_width\` numeric,
  	\`sizes_w480_height\` numeric,
  	\`sizes_w480_mime_type\` text,
  	\`sizes_w480_filesize\` numeric,
  	\`sizes_w480_filename\` text,
  	\`sizes_w960_url\` text,
  	\`sizes_w960_width\` numeric,
  	\`sizes_w960_height\` numeric,
  	\`sizes_w960_mime_type\` text,
  	\`sizes_w960_filesize\` numeric,
  	\`sizes_w960_filename\` text
  );
  `)
  await db.run(sql`CREATE INDEX \`media_updated_at_idx\` ON \`media\` (\`updated_at\`);`)
  await db.run(sql`CREATE INDEX \`media_created_at_idx\` ON \`media\` (\`created_at\`);`)
  await db.run(sql`CREATE INDEX \`media__status_idx\` ON \`media\` (\`_status\`);`)
  await db.run(sql`CREATE UNIQUE INDEX \`media_filename_idx\` ON \`media\` (\`filename\`);`)
  await db.run(sql`CREATE INDEX \`media_sizes_w480_sizes_w480_filename_idx\` ON \`media\` (\`sizes_w480_filename\`);`)
  await db.run(sql`CREATE INDEX \`media_sizes_w960_sizes_w960_filename_idx\` ON \`media\` (\`sizes_w960_filename\`);`)
  await db.run(sql`CREATE TABLE \`_media_v\` (
  	\`id\` integer PRIMARY KEY NOT NULL,
  	\`parent_id\` integer,
  	\`version_alt\` text,
  	\`version_identifiable_child\` text,
  	\`version_parent_permission\` integer DEFAULT false,
  	\`version_updated_at\` text,
  	\`version_created_at\` text,
  	\`version__status\` text DEFAULT 'draft',
  	\`version_url\` text,
  	\`version_thumbnail_u_r_l\` text,
  	\`version_filename\` text,
  	\`version_mime_type\` text,
  	\`version_filesize\` numeric,
  	\`version_width\` numeric,
  	\`version_height\` numeric,
  	\`version_focal_x\` numeric,
  	\`version_focal_y\` numeric,
  	\`version_sizes_w480_url\` text,
  	\`version_sizes_w480_width\` numeric,
  	\`version_sizes_w480_height\` numeric,
  	\`version_sizes_w480_mime_type\` text,
  	\`version_sizes_w480_filesize\` numeric,
  	\`version_sizes_w480_filename\` text,
  	\`version_sizes_w960_url\` text,
  	\`version_sizes_w960_width\` numeric,
  	\`version_sizes_w960_height\` numeric,
  	\`version_sizes_w960_mime_type\` text,
  	\`version_sizes_w960_filesize\` numeric,
  	\`version_sizes_w960_filename\` text,
  	\`created_at\` text DEFAULT (strftime('%Y-%m-%dT%H:%M:%fZ', 'now')) NOT NULL,
  	\`updated_at\` text DEFAULT (strftime('%Y-%m-%dT%H:%M:%fZ', 'now')) NOT NULL,
  	\`latest\` integer,
  	FOREIGN KEY (\`parent_id\`) REFERENCES \`media\`(\`id\`) ON UPDATE no action ON DELETE set null
  );
  `)
  await db.run(sql`CREATE INDEX \`_media_v_parent_idx\` ON \`_media_v\` (\`parent_id\`);`)
  await db.run(sql`CREATE INDEX \`_media_v_version_version_updated_at_idx\` ON \`_media_v\` (\`version_updated_at\`);`)
  await db.run(sql`CREATE INDEX \`_media_v_version_version_created_at_idx\` ON \`_media_v\` (\`version_created_at\`);`)
  await db.run(sql`CREATE INDEX \`_media_v_version_version__status_idx\` ON \`_media_v\` (\`version__status\`);`)
  await db.run(sql`CREATE INDEX \`_media_v_version_version_filename_idx\` ON \`_media_v\` (\`version_filename\`);`)
  await db.run(sql`CREATE INDEX \`_media_v_version_sizes_w480_version_sizes_w480_filename_idx\` ON \`_media_v\` (\`version_sizes_w480_filename\`);`)
  await db.run(sql`CREATE INDEX \`_media_v_version_sizes_w960_version_sizes_w960_filename_idx\` ON \`_media_v\` (\`version_sizes_w960_filename\`);`)
  await db.run(sql`CREATE INDEX \`_media_v_created_at_idx\` ON \`_media_v\` (\`created_at\`);`)
  await db.run(sql`CREATE INDEX \`_media_v_updated_at_idx\` ON \`_media_v\` (\`updated_at\`);`)
  await db.run(sql`CREATE INDEX \`_media_v_latest_idx\` ON \`_media_v\` (\`latest\`);`)
  await db.run(sql`CREATE TABLE \`classes_focus\` (
  	\`_order\` integer NOT NULL,
  	\`_parent_id\` integer NOT NULL,
  	\`id\` text PRIMARY KEY NOT NULL,
  	\`text\` text,
  	FOREIGN KEY (\`_parent_id\`) REFERENCES \`classes\`(\`id\`) ON UPDATE no action ON DELETE cascade
  );
  `)
  await db.run(sql`CREATE INDEX \`classes_focus_order_idx\` ON \`classes_focus\` (\`_order\`);`)
  await db.run(sql`CREATE INDEX \`classes_focus_parent_id_idx\` ON \`classes_focus\` (\`_parent_id\`);`)
  await db.run(sql`CREATE TABLE \`classes_objectives\` (
  	\`_order\` integer NOT NULL,
  	\`_parent_id\` integer NOT NULL,
  	\`id\` text PRIMARY KEY NOT NULL,
  	\`text\` text,
  	FOREIGN KEY (\`_parent_id\`) REFERENCES \`classes\`(\`id\`) ON UPDATE no action ON DELETE cascade
  );
  `)
  await db.run(sql`CREATE INDEX \`classes_objectives_order_idx\` ON \`classes_objectives\` (\`_order\`);`)
  await db.run(sql`CREATE INDEX \`classes_objectives_parent_id_idx\` ON \`classes_objectives\` (\`_parent_id\`);`)
  await db.run(sql`CREATE TABLE \`classes_activities\` (
  	\`_order\` integer NOT NULL,
  	\`_parent_id\` integer NOT NULL,
  	\`id\` text PRIMARY KEY NOT NULL,
  	\`text\` text,
  	FOREIGN KEY (\`_parent_id\`) REFERENCES \`classes\`(\`id\`) ON UPDATE no action ON DELETE cascade
  );
  `)
  await db.run(sql`CREATE INDEX \`classes_activities_order_idx\` ON \`classes_activities\` (\`_order\`);`)
  await db.run(sql`CREATE INDEX \`classes_activities_parent_id_idx\` ON \`classes_activities\` (\`_parent_id\`);`)
  await db.run(sql`CREATE TABLE \`classes_milestones\` (
  	\`_order\` integer NOT NULL,
  	\`_parent_id\` integer NOT NULL,
  	\`id\` text PRIMARY KEY NOT NULL,
  	\`text\` text,
  	FOREIGN KEY (\`_parent_id\`) REFERENCES \`classes\`(\`id\`) ON UPDATE no action ON DELETE cascade
  );
  `)
  await db.run(sql`CREATE INDEX \`classes_milestones_order_idx\` ON \`classes_milestones\` (\`_order\`);`)
  await db.run(sql`CREATE INDEX \`classes_milestones_parent_id_idx\` ON \`classes_milestones\` (\`_parent_id\`);`)
  await db.run(sql`CREATE TABLE \`classes_day\` (
  	\`_order\` integer NOT NULL,
  	\`_parent_id\` integer NOT NULL,
  	\`id\` text PRIMARY KEY NOT NULL,
  	\`time\` text,
  	\`title\` text,
  	\`text\` text,
  	FOREIGN KEY (\`_parent_id\`) REFERENCES \`classes\`(\`id\`) ON UPDATE no action ON DELETE cascade
  );
  `)
  await db.run(sql`CREATE INDEX \`classes_day_order_idx\` ON \`classes_day\` (\`_order\`);`)
  await db.run(sql`CREATE INDEX \`classes_day_parent_id_idx\` ON \`classes_day\` (\`_parent_id\`);`)
  await db.run(sql`CREATE TABLE \`classes\` (
  	\`id\` integer PRIMARY KEY NOT NULL,
  	\`name\` text,
  	\`slug\` text,
  	\`min_age\` numeric,
  	\`max_age\` numeric,
  	\`crm_code\` text,
  	\`short\` text,
  	\`text\` text,
  	\`photo_id\` integer,
  	\`order\` numeric DEFAULT 10,
  	\`updated_at\` text DEFAULT (strftime('%Y-%m-%dT%H:%M:%fZ', 'now')) NOT NULL,
  	\`created_at\` text DEFAULT (strftime('%Y-%m-%dT%H:%M:%fZ', 'now')) NOT NULL,
  	\`_status\` text DEFAULT 'draft',
  	FOREIGN KEY (\`photo_id\`) REFERENCES \`media\`(\`id\`) ON UPDATE no action ON DELETE set null
  );
  `)
  await db.run(sql`CREATE UNIQUE INDEX \`classes_slug_idx\` ON \`classes\` (\`slug\`);`)
  await db.run(sql`CREATE UNIQUE INDEX \`classes_crm_code_idx\` ON \`classes\` (\`crm_code\`);`)
  await db.run(sql`CREATE INDEX \`classes_photo_idx\` ON \`classes\` (\`photo_id\`);`)
  await db.run(sql`CREATE INDEX \`classes_updated_at_idx\` ON \`classes\` (\`updated_at\`);`)
  await db.run(sql`CREATE INDEX \`classes_created_at_idx\` ON \`classes\` (\`created_at\`);`)
  await db.run(sql`CREATE INDEX \`classes__status_idx\` ON \`classes\` (\`_status\`);`)
  await db.run(sql`CREATE TABLE \`_classes_v_version_focus\` (
  	\`_order\` integer NOT NULL,
  	\`_parent_id\` integer NOT NULL,
  	\`id\` integer PRIMARY KEY NOT NULL,
  	\`text\` text,
  	\`_uuid\` text,
  	FOREIGN KEY (\`_parent_id\`) REFERENCES \`_classes_v\`(\`id\`) ON UPDATE no action ON DELETE cascade
  );
  `)
  await db.run(sql`CREATE INDEX \`_classes_v_version_focus_order_idx\` ON \`_classes_v_version_focus\` (\`_order\`);`)
  await db.run(sql`CREATE INDEX \`_classes_v_version_focus_parent_id_idx\` ON \`_classes_v_version_focus\` (\`_parent_id\`);`)
  await db.run(sql`CREATE TABLE \`_classes_v_version_objectives\` (
  	\`_order\` integer NOT NULL,
  	\`_parent_id\` integer NOT NULL,
  	\`id\` integer PRIMARY KEY NOT NULL,
  	\`text\` text,
  	\`_uuid\` text,
  	FOREIGN KEY (\`_parent_id\`) REFERENCES \`_classes_v\`(\`id\`) ON UPDATE no action ON DELETE cascade
  );
  `)
  await db.run(sql`CREATE INDEX \`_classes_v_version_objectives_order_idx\` ON \`_classes_v_version_objectives\` (\`_order\`);`)
  await db.run(sql`CREATE INDEX \`_classes_v_version_objectives_parent_id_idx\` ON \`_classes_v_version_objectives\` (\`_parent_id\`);`)
  await db.run(sql`CREATE TABLE \`_classes_v_version_activities\` (
  	\`_order\` integer NOT NULL,
  	\`_parent_id\` integer NOT NULL,
  	\`id\` integer PRIMARY KEY NOT NULL,
  	\`text\` text,
  	\`_uuid\` text,
  	FOREIGN KEY (\`_parent_id\`) REFERENCES \`_classes_v\`(\`id\`) ON UPDATE no action ON DELETE cascade
  );
  `)
  await db.run(sql`CREATE INDEX \`_classes_v_version_activities_order_idx\` ON \`_classes_v_version_activities\` (\`_order\`);`)
  await db.run(sql`CREATE INDEX \`_classes_v_version_activities_parent_id_idx\` ON \`_classes_v_version_activities\` (\`_parent_id\`);`)
  await db.run(sql`CREATE TABLE \`_classes_v_version_milestones\` (
  	\`_order\` integer NOT NULL,
  	\`_parent_id\` integer NOT NULL,
  	\`id\` integer PRIMARY KEY NOT NULL,
  	\`text\` text,
  	\`_uuid\` text,
  	FOREIGN KEY (\`_parent_id\`) REFERENCES \`_classes_v\`(\`id\`) ON UPDATE no action ON DELETE cascade
  );
  `)
  await db.run(sql`CREATE INDEX \`_classes_v_version_milestones_order_idx\` ON \`_classes_v_version_milestones\` (\`_order\`);`)
  await db.run(sql`CREATE INDEX \`_classes_v_version_milestones_parent_id_idx\` ON \`_classes_v_version_milestones\` (\`_parent_id\`);`)
  await db.run(sql`CREATE TABLE \`_classes_v_version_day\` (
  	\`_order\` integer NOT NULL,
  	\`_parent_id\` integer NOT NULL,
  	\`id\` integer PRIMARY KEY NOT NULL,
  	\`time\` text,
  	\`title\` text,
  	\`text\` text,
  	\`_uuid\` text,
  	FOREIGN KEY (\`_parent_id\`) REFERENCES \`_classes_v\`(\`id\`) ON UPDATE no action ON DELETE cascade
  );
  `)
  await db.run(sql`CREATE INDEX \`_classes_v_version_day_order_idx\` ON \`_classes_v_version_day\` (\`_order\`);`)
  await db.run(sql`CREATE INDEX \`_classes_v_version_day_parent_id_idx\` ON \`_classes_v_version_day\` (\`_parent_id\`);`)
  await db.run(sql`CREATE TABLE \`_classes_v\` (
  	\`id\` integer PRIMARY KEY NOT NULL,
  	\`parent_id\` integer,
  	\`version_name\` text,
  	\`version_slug\` text,
  	\`version_min_age\` numeric,
  	\`version_max_age\` numeric,
  	\`version_crm_code\` text,
  	\`version_short\` text,
  	\`version_text\` text,
  	\`version_photo_id\` integer,
  	\`version_order\` numeric DEFAULT 10,
  	\`version_updated_at\` text,
  	\`version_created_at\` text,
  	\`version__status\` text DEFAULT 'draft',
  	\`created_at\` text DEFAULT (strftime('%Y-%m-%dT%H:%M:%fZ', 'now')) NOT NULL,
  	\`updated_at\` text DEFAULT (strftime('%Y-%m-%dT%H:%M:%fZ', 'now')) NOT NULL,
  	\`latest\` integer,
  	FOREIGN KEY (\`parent_id\`) REFERENCES \`classes\`(\`id\`) ON UPDATE no action ON DELETE set null,
  	FOREIGN KEY (\`version_photo_id\`) REFERENCES \`media\`(\`id\`) ON UPDATE no action ON DELETE set null
  );
  `)
  await db.run(sql`CREATE INDEX \`_classes_v_parent_idx\` ON \`_classes_v\` (\`parent_id\`);`)
  await db.run(sql`CREATE INDEX \`_classes_v_version_version_slug_idx\` ON \`_classes_v\` (\`version_slug\`);`)
  await db.run(sql`CREATE INDEX \`_classes_v_version_version_crm_code_idx\` ON \`_classes_v\` (\`version_crm_code\`);`)
  await db.run(sql`CREATE INDEX \`_classes_v_version_version_photo_idx\` ON \`_classes_v\` (\`version_photo_id\`);`)
  await db.run(sql`CREATE INDEX \`_classes_v_version_version_updated_at_idx\` ON \`_classes_v\` (\`version_updated_at\`);`)
  await db.run(sql`CREATE INDEX \`_classes_v_version_version_created_at_idx\` ON \`_classes_v\` (\`version_created_at\`);`)
  await db.run(sql`CREATE INDEX \`_classes_v_version_version__status_idx\` ON \`_classes_v\` (\`version__status\`);`)
  await db.run(sql`CREATE INDEX \`_classes_v_created_at_idx\` ON \`_classes_v\` (\`created_at\`);`)
  await db.run(sql`CREATE INDEX \`_classes_v_updated_at_idx\` ON \`_classes_v\` (\`updated_at\`);`)
  await db.run(sql`CREATE INDEX \`_classes_v_latest_idx\` ON \`_classes_v\` (\`latest\`);`)
  await db.run(sql`CREATE TABLE \`testimonials\` (
  	\`id\` integer PRIMARY KEY NOT NULL,
  	\`name\` text,
  	\`relation\` text,
  	\`text\` text,
  	\`permission_on_file\` integer DEFAULT false,
  	\`order\` numeric DEFAULT 10,
  	\`updated_at\` text DEFAULT (strftime('%Y-%m-%dT%H:%M:%fZ', 'now')) NOT NULL,
  	\`created_at\` text DEFAULT (strftime('%Y-%m-%dT%H:%M:%fZ', 'now')) NOT NULL,
  	\`_status\` text DEFAULT 'draft'
  );
  `)
  await db.run(sql`CREATE INDEX \`testimonials_updated_at_idx\` ON \`testimonials\` (\`updated_at\`);`)
  await db.run(sql`CREATE INDEX \`testimonials_created_at_idx\` ON \`testimonials\` (\`created_at\`);`)
  await db.run(sql`CREATE INDEX \`testimonials__status_idx\` ON \`testimonials\` (\`_status\`);`)
  await db.run(sql`CREATE TABLE \`_testimonials_v\` (
  	\`id\` integer PRIMARY KEY NOT NULL,
  	\`parent_id\` integer,
  	\`version_name\` text,
  	\`version_relation\` text,
  	\`version_text\` text,
  	\`version_permission_on_file\` integer DEFAULT false,
  	\`version_order\` numeric DEFAULT 10,
  	\`version_updated_at\` text,
  	\`version_created_at\` text,
  	\`version__status\` text DEFAULT 'draft',
  	\`created_at\` text DEFAULT (strftime('%Y-%m-%dT%H:%M:%fZ', 'now')) NOT NULL,
  	\`updated_at\` text DEFAULT (strftime('%Y-%m-%dT%H:%M:%fZ', 'now')) NOT NULL,
  	\`latest\` integer,
  	FOREIGN KEY (\`parent_id\`) REFERENCES \`testimonials\`(\`id\`) ON UPDATE no action ON DELETE set null
  );
  `)
  await db.run(sql`CREATE INDEX \`_testimonials_v_parent_idx\` ON \`_testimonials_v\` (\`parent_id\`);`)
  await db.run(sql`CREATE INDEX \`_testimonials_v_version_version_updated_at_idx\` ON \`_testimonials_v\` (\`version_updated_at\`);`)
  await db.run(sql`CREATE INDEX \`_testimonials_v_version_version_created_at_idx\` ON \`_testimonials_v\` (\`version_created_at\`);`)
  await db.run(sql`CREATE INDEX \`_testimonials_v_version_version__status_idx\` ON \`_testimonials_v\` (\`version__status\`);`)
  await db.run(sql`CREATE INDEX \`_testimonials_v_created_at_idx\` ON \`_testimonials_v\` (\`created_at\`);`)
  await db.run(sql`CREATE INDEX \`_testimonials_v_updated_at_idx\` ON \`_testimonials_v\` (\`updated_at\`);`)
  await db.run(sql`CREATE INDEX \`_testimonials_v_latest_idx\` ON \`_testimonials_v\` (\`latest\`);`)
  await db.run(sql`CREATE TABLE \`announcements\` (
  	\`id\` integer PRIMARY KEY NOT NULL,
  	\`text\` text,
  	\`link_text\` text,
  	\`link_to\` text,
  	\`from\` text,
  	\`until\` text,
  	\`updated_at\` text DEFAULT (strftime('%Y-%m-%dT%H:%M:%fZ', 'now')) NOT NULL,
  	\`created_at\` text DEFAULT (strftime('%Y-%m-%dT%H:%M:%fZ', 'now')) NOT NULL,
  	\`_status\` text DEFAULT 'draft'
  );
  `)
  await db.run(sql`CREATE INDEX \`announcements_updated_at_idx\` ON \`announcements\` (\`updated_at\`);`)
  await db.run(sql`CREATE INDEX \`announcements_created_at_idx\` ON \`announcements\` (\`created_at\`);`)
  await db.run(sql`CREATE INDEX \`announcements__status_idx\` ON \`announcements\` (\`_status\`);`)
  await db.run(sql`CREATE TABLE \`_announcements_v\` (
  	\`id\` integer PRIMARY KEY NOT NULL,
  	\`parent_id\` integer,
  	\`version_text\` text,
  	\`version_link_text\` text,
  	\`version_link_to\` text,
  	\`version_from\` text,
  	\`version_until\` text,
  	\`version_updated_at\` text,
  	\`version_created_at\` text,
  	\`version__status\` text DEFAULT 'draft',
  	\`created_at\` text DEFAULT (strftime('%Y-%m-%dT%H:%M:%fZ', 'now')) NOT NULL,
  	\`updated_at\` text DEFAULT (strftime('%Y-%m-%dT%H:%M:%fZ', 'now')) NOT NULL,
  	\`latest\` integer,
  	FOREIGN KEY (\`parent_id\`) REFERENCES \`announcements\`(\`id\`) ON UPDATE no action ON DELETE set null
  );
  `)
  await db.run(sql`CREATE INDEX \`_announcements_v_parent_idx\` ON \`_announcements_v\` (\`parent_id\`);`)
  await db.run(sql`CREATE INDEX \`_announcements_v_version_version_updated_at_idx\` ON \`_announcements_v\` (\`version_updated_at\`);`)
  await db.run(sql`CREATE INDEX \`_announcements_v_version_version_created_at_idx\` ON \`_announcements_v\` (\`version_created_at\`);`)
  await db.run(sql`CREATE INDEX \`_announcements_v_version_version__status_idx\` ON \`_announcements_v\` (\`version__status\`);`)
  await db.run(sql`CREATE INDEX \`_announcements_v_created_at_idx\` ON \`_announcements_v\` (\`created_at\`);`)
  await db.run(sql`CREATE INDEX \`_announcements_v_updated_at_idx\` ON \`_announcements_v\` (\`updated_at\`);`)
  await db.run(sql`CREATE INDEX \`_announcements_v_latest_idx\` ON \`_announcements_v\` (\`latest\`);`)
  await db.run(sql`CREATE TABLE \`gallery_photos\` (
  	\`_order\` integer NOT NULL,
  	\`_parent_id\` integer NOT NULL,
  	\`id\` text PRIMARY KEY NOT NULL,
  	\`photo_id\` integer,
  	FOREIGN KEY (\`photo_id\`) REFERENCES \`media\`(\`id\`) ON UPDATE no action ON DELETE set null,
  	FOREIGN KEY (\`_parent_id\`) REFERENCES \`gallery\`(\`id\`) ON UPDATE no action ON DELETE cascade
  );
  `)
  await db.run(sql`CREATE INDEX \`gallery_photos_order_idx\` ON \`gallery_photos\` (\`_order\`);`)
  await db.run(sql`CREATE INDEX \`gallery_photos_parent_id_idx\` ON \`gallery_photos\` (\`_parent_id\`);`)
  await db.run(sql`CREATE INDEX \`gallery_photos_photo_idx\` ON \`gallery_photos\` (\`photo_id\`);`)
  await db.run(sql`CREATE TABLE \`gallery\` (
  	\`id\` integer PRIMARY KEY NOT NULL,
  	\`title\` text,
  	\`date\` text,
  	\`updated_at\` text DEFAULT (strftime('%Y-%m-%dT%H:%M:%fZ', 'now')) NOT NULL,
  	\`created_at\` text DEFAULT (strftime('%Y-%m-%dT%H:%M:%fZ', 'now')) NOT NULL,
  	\`_status\` text DEFAULT 'draft'
  );
  `)
  await db.run(sql`CREATE INDEX \`gallery_updated_at_idx\` ON \`gallery\` (\`updated_at\`);`)
  await db.run(sql`CREATE INDEX \`gallery_created_at_idx\` ON \`gallery\` (\`created_at\`);`)
  await db.run(sql`CREATE INDEX \`gallery__status_idx\` ON \`gallery\` (\`_status\`);`)
  await db.run(sql`CREATE TABLE \`_gallery_v_version_photos\` (
  	\`_order\` integer NOT NULL,
  	\`_parent_id\` integer NOT NULL,
  	\`id\` integer PRIMARY KEY NOT NULL,
  	\`photo_id\` integer,
  	\`_uuid\` text,
  	FOREIGN KEY (\`photo_id\`) REFERENCES \`media\`(\`id\`) ON UPDATE no action ON DELETE set null,
  	FOREIGN KEY (\`_parent_id\`) REFERENCES \`_gallery_v\`(\`id\`) ON UPDATE no action ON DELETE cascade
  );
  `)
  await db.run(sql`CREATE INDEX \`_gallery_v_version_photos_order_idx\` ON \`_gallery_v_version_photos\` (\`_order\`);`)
  await db.run(sql`CREATE INDEX \`_gallery_v_version_photos_parent_id_idx\` ON \`_gallery_v_version_photos\` (\`_parent_id\`);`)
  await db.run(sql`CREATE INDEX \`_gallery_v_version_photos_photo_idx\` ON \`_gallery_v_version_photos\` (\`photo_id\`);`)
  await db.run(sql`CREATE TABLE \`_gallery_v\` (
  	\`id\` integer PRIMARY KEY NOT NULL,
  	\`parent_id\` integer,
  	\`version_title\` text,
  	\`version_date\` text,
  	\`version_updated_at\` text,
  	\`version_created_at\` text,
  	\`version__status\` text DEFAULT 'draft',
  	\`created_at\` text DEFAULT (strftime('%Y-%m-%dT%H:%M:%fZ', 'now')) NOT NULL,
  	\`updated_at\` text DEFAULT (strftime('%Y-%m-%dT%H:%M:%fZ', 'now')) NOT NULL,
  	\`latest\` integer,
  	FOREIGN KEY (\`parent_id\`) REFERENCES \`gallery\`(\`id\`) ON UPDATE no action ON DELETE set null
  );
  `)
  await db.run(sql`CREATE INDEX \`_gallery_v_parent_idx\` ON \`_gallery_v\` (\`parent_id\`);`)
  await db.run(sql`CREATE INDEX \`_gallery_v_version_version_updated_at_idx\` ON \`_gallery_v\` (\`version_updated_at\`);`)
  await db.run(sql`CREATE INDEX \`_gallery_v_version_version_created_at_idx\` ON \`_gallery_v\` (\`version_created_at\`);`)
  await db.run(sql`CREATE INDEX \`_gallery_v_version_version__status_idx\` ON \`_gallery_v\` (\`version__status\`);`)
  await db.run(sql`CREATE INDEX \`_gallery_v_created_at_idx\` ON \`_gallery_v\` (\`created_at\`);`)
  await db.run(sql`CREATE INDEX \`_gallery_v_updated_at_idx\` ON \`_gallery_v\` (\`updated_at\`);`)
  await db.run(sql`CREATE INDEX \`_gallery_v_latest_idx\` ON \`_gallery_v\` (\`latest\`);`)
  await db.run(sql`CREATE TABLE \`events\` (
  	\`id\` integer PRIMARY KEY NOT NULL,
  	\`title\` text,
  	\`date\` text,
  	\`time\` text,
  	\`text\` text,
  	\`photo_id\` integer,
  	\`updated_at\` text DEFAULT (strftime('%Y-%m-%dT%H:%M:%fZ', 'now')) NOT NULL,
  	\`created_at\` text DEFAULT (strftime('%Y-%m-%dT%H:%M:%fZ', 'now')) NOT NULL,
  	\`_status\` text DEFAULT 'draft',
  	FOREIGN KEY (\`photo_id\`) REFERENCES \`media\`(\`id\`) ON UPDATE no action ON DELETE set null
  );
  `)
  await db.run(sql`CREATE INDEX \`events_photo_idx\` ON \`events\` (\`photo_id\`);`)
  await db.run(sql`CREATE INDEX \`events_updated_at_idx\` ON \`events\` (\`updated_at\`);`)
  await db.run(sql`CREATE INDEX \`events_created_at_idx\` ON \`events\` (\`created_at\`);`)
  await db.run(sql`CREATE INDEX \`events__status_idx\` ON \`events\` (\`_status\`);`)
  await db.run(sql`CREATE TABLE \`_events_v\` (
  	\`id\` integer PRIMARY KEY NOT NULL,
  	\`parent_id\` integer,
  	\`version_title\` text,
  	\`version_date\` text,
  	\`version_time\` text,
  	\`version_text\` text,
  	\`version_photo_id\` integer,
  	\`version_updated_at\` text,
  	\`version_created_at\` text,
  	\`version__status\` text DEFAULT 'draft',
  	\`created_at\` text DEFAULT (strftime('%Y-%m-%dT%H:%M:%fZ', 'now')) NOT NULL,
  	\`updated_at\` text DEFAULT (strftime('%Y-%m-%dT%H:%M:%fZ', 'now')) NOT NULL,
  	\`latest\` integer,
  	FOREIGN KEY (\`parent_id\`) REFERENCES \`events\`(\`id\`) ON UPDATE no action ON DELETE set null,
  	FOREIGN KEY (\`version_photo_id\`) REFERENCES \`media\`(\`id\`) ON UPDATE no action ON DELETE set null
  );
  `)
  await db.run(sql`CREATE INDEX \`_events_v_parent_idx\` ON \`_events_v\` (\`parent_id\`);`)
  await db.run(sql`CREATE INDEX \`_events_v_version_version_photo_idx\` ON \`_events_v\` (\`version_photo_id\`);`)
  await db.run(sql`CREATE INDEX \`_events_v_version_version_updated_at_idx\` ON \`_events_v\` (\`version_updated_at\`);`)
  await db.run(sql`CREATE INDEX \`_events_v_version_version_created_at_idx\` ON \`_events_v\` (\`version_created_at\`);`)
  await db.run(sql`CREATE INDEX \`_events_v_version_version__status_idx\` ON \`_events_v\` (\`version__status\`);`)
  await db.run(sql`CREATE INDEX \`_events_v_created_at_idx\` ON \`_events_v\` (\`created_at\`);`)
  await db.run(sql`CREATE INDEX \`_events_v_updated_at_idx\` ON \`_events_v\` (\`updated_at\`);`)
  await db.run(sql`CREATE INDEX \`_events_v_latest_idx\` ON \`_events_v\` (\`latest\`);`)
  await db.run(sql`CREATE TABLE \`articles_sections\` (
  	\`_order\` integer NOT NULL,
  	\`_parent_id\` integer NOT NULL,
  	\`id\` text PRIMARY KEY NOT NULL,
  	\`heading\` text,
  	\`text\` text,
  	FOREIGN KEY (\`_parent_id\`) REFERENCES \`articles\`(\`id\`) ON UPDATE no action ON DELETE cascade
  );
  `)
  await db.run(sql`CREATE INDEX \`articles_sections_order_idx\` ON \`articles_sections\` (\`_order\`);`)
  await db.run(sql`CREATE INDEX \`articles_sections_parent_id_idx\` ON \`articles_sections\` (\`_parent_id\`);`)
  await db.run(sql`CREATE TABLE \`articles\` (
  	\`id\` integer PRIMARY KEY NOT NULL,
  	\`title\` text,
  	\`slug\` text,
  	\`summary\` text,
  	\`photo_id\` integer,
  	\`seo_title\` text,
  	\`seo_description\` text,
  	\`updated_at\` text DEFAULT (strftime('%Y-%m-%dT%H:%M:%fZ', 'now')) NOT NULL,
  	\`created_at\` text DEFAULT (strftime('%Y-%m-%dT%H:%M:%fZ', 'now')) NOT NULL,
  	\`_status\` text DEFAULT 'draft',
  	FOREIGN KEY (\`photo_id\`) REFERENCES \`media\`(\`id\`) ON UPDATE no action ON DELETE set null
  );
  `)
  await db.run(sql`CREATE UNIQUE INDEX \`articles_slug_idx\` ON \`articles\` (\`slug\`);`)
  await db.run(sql`CREATE INDEX \`articles_photo_idx\` ON \`articles\` (\`photo_id\`);`)
  await db.run(sql`CREATE INDEX \`articles_updated_at_idx\` ON \`articles\` (\`updated_at\`);`)
  await db.run(sql`CREATE INDEX \`articles_created_at_idx\` ON \`articles\` (\`created_at\`);`)
  await db.run(sql`CREATE INDEX \`articles__status_idx\` ON \`articles\` (\`_status\`);`)
  await db.run(sql`CREATE TABLE \`_articles_v_version_sections\` (
  	\`_order\` integer NOT NULL,
  	\`_parent_id\` integer NOT NULL,
  	\`id\` integer PRIMARY KEY NOT NULL,
  	\`heading\` text,
  	\`text\` text,
  	\`_uuid\` text,
  	FOREIGN KEY (\`_parent_id\`) REFERENCES \`_articles_v\`(\`id\`) ON UPDATE no action ON DELETE cascade
  );
  `)
  await db.run(sql`CREATE INDEX \`_articles_v_version_sections_order_idx\` ON \`_articles_v_version_sections\` (\`_order\`);`)
  await db.run(sql`CREATE INDEX \`_articles_v_version_sections_parent_id_idx\` ON \`_articles_v_version_sections\` (\`_parent_id\`);`)
  await db.run(sql`CREATE TABLE \`_articles_v\` (
  	\`id\` integer PRIMARY KEY NOT NULL,
  	\`parent_id\` integer,
  	\`version_title\` text,
  	\`version_slug\` text,
  	\`version_summary\` text,
  	\`version_photo_id\` integer,
  	\`version_seo_title\` text,
  	\`version_seo_description\` text,
  	\`version_updated_at\` text,
  	\`version_created_at\` text,
  	\`version__status\` text DEFAULT 'draft',
  	\`created_at\` text DEFAULT (strftime('%Y-%m-%dT%H:%M:%fZ', 'now')) NOT NULL,
  	\`updated_at\` text DEFAULT (strftime('%Y-%m-%dT%H:%M:%fZ', 'now')) NOT NULL,
  	\`latest\` integer,
  	FOREIGN KEY (\`parent_id\`) REFERENCES \`articles\`(\`id\`) ON UPDATE no action ON DELETE set null,
  	FOREIGN KEY (\`version_photo_id\`) REFERENCES \`media\`(\`id\`) ON UPDATE no action ON DELETE set null
  );
  `)
  await db.run(sql`CREATE INDEX \`_articles_v_parent_idx\` ON \`_articles_v\` (\`parent_id\`);`)
  await db.run(sql`CREATE INDEX \`_articles_v_version_version_slug_idx\` ON \`_articles_v\` (\`version_slug\`);`)
  await db.run(sql`CREATE INDEX \`_articles_v_version_version_photo_idx\` ON \`_articles_v\` (\`version_photo_id\`);`)
  await db.run(sql`CREATE INDEX \`_articles_v_version_version_updated_at_idx\` ON \`_articles_v\` (\`version_updated_at\`);`)
  await db.run(sql`CREATE INDEX \`_articles_v_version_version_created_at_idx\` ON \`_articles_v\` (\`version_created_at\`);`)
  await db.run(sql`CREATE INDEX \`_articles_v_version_version__status_idx\` ON \`_articles_v\` (\`version__status\`);`)
  await db.run(sql`CREATE INDEX \`_articles_v_created_at_idx\` ON \`_articles_v\` (\`created_at\`);`)
  await db.run(sql`CREATE INDEX \`_articles_v_updated_at_idx\` ON \`_articles_v\` (\`updated_at\`);`)
  await db.run(sql`CREATE INDEX \`_articles_v_latest_idx\` ON \`_articles_v\` (\`latest\`);`)
  await db.run(sql`CREATE TABLE \`users_sessions\` (
  	\`_order\` integer NOT NULL,
  	\`_parent_id\` integer NOT NULL,
  	\`id\` text PRIMARY KEY NOT NULL,
  	\`created_at\` text,
  	\`expires_at\` text NOT NULL,
  	FOREIGN KEY (\`_parent_id\`) REFERENCES \`users\`(\`id\`) ON UPDATE no action ON DELETE cascade
  );
  `)
  await db.run(sql`CREATE INDEX \`users_sessions_order_idx\` ON \`users_sessions\` (\`_order\`);`)
  await db.run(sql`CREATE INDEX \`users_sessions_parent_id_idx\` ON \`users_sessions\` (\`_parent_id\`);`)
  await db.run(sql`CREATE TABLE \`users\` (
  	\`id\` integer PRIMARY KEY NOT NULL,
  	\`name\` text NOT NULL,
  	\`role\` text NOT NULL,
  	\`updated_at\` text DEFAULT (strftime('%Y-%m-%dT%H:%M:%fZ', 'now')) NOT NULL,
  	\`created_at\` text DEFAULT (strftime('%Y-%m-%dT%H:%M:%fZ', 'now')) NOT NULL,
  	\`email\` text NOT NULL,
  	\`reset_password_token\` text,
  	\`reset_password_expiration\` text,
  	\`salt\` text,
  	\`hash\` text,
  	\`reset_password_requested_at\` text,
  	\`login_attempts\` numeric DEFAULT 0,
  	\`lock_until\` text
  );
  `)
  await db.run(sql`CREATE INDEX \`users_updated_at_idx\` ON \`users\` (\`updated_at\`);`)
  await db.run(sql`CREATE INDEX \`users_created_at_idx\` ON \`users\` (\`created_at\`);`)
  await db.run(sql`CREATE UNIQUE INDEX \`users_email_idx\` ON \`users\` (\`email\`);`)
  await db.run(sql`CREATE TABLE \`payload_kv\` (
  	\`id\` integer PRIMARY KEY NOT NULL,
  	\`key\` text NOT NULL,
  	\`data\` text NOT NULL
  );
  `)
  await db.run(sql`CREATE UNIQUE INDEX \`payload_kv_key_idx\` ON \`payload_kv\` (\`key\`);`)
  await db.run(sql`CREATE TABLE \`payload_locked_documents\` (
  	\`id\` integer PRIMARY KEY NOT NULL,
  	\`global_slug\` text,
  	\`updated_at\` text DEFAULT (strftime('%Y-%m-%dT%H:%M:%fZ', 'now')) NOT NULL,
  	\`created_at\` text DEFAULT (strftime('%Y-%m-%dT%H:%M:%fZ', 'now')) NOT NULL
  );
  `)
  await db.run(sql`CREATE INDEX \`payload_locked_documents_global_slug_idx\` ON \`payload_locked_documents\` (\`global_slug\`);`)
  await db.run(sql`CREATE INDEX \`payload_locked_documents_updated_at_idx\` ON \`payload_locked_documents\` (\`updated_at\`);`)
  await db.run(sql`CREATE INDEX \`payload_locked_documents_created_at_idx\` ON \`payload_locked_documents\` (\`created_at\`);`)
  await db.run(sql`CREATE TABLE \`payload_locked_documents_rels\` (
  	\`id\` integer PRIMARY KEY NOT NULL,
  	\`order\` integer,
  	\`parent_id\` integer NOT NULL,
  	\`path\` text NOT NULL,
  	\`media_id\` integer,
  	\`classes_id\` integer,
  	\`testimonials_id\` integer,
  	\`announcements_id\` integer,
  	\`gallery_id\` integer,
  	\`events_id\` integer,
  	\`articles_id\` integer,
  	\`users_id\` integer,
  	FOREIGN KEY (\`parent_id\`) REFERENCES \`payload_locked_documents\`(\`id\`) ON UPDATE no action ON DELETE cascade,
  	FOREIGN KEY (\`media_id\`) REFERENCES \`media\`(\`id\`) ON UPDATE no action ON DELETE cascade,
  	FOREIGN KEY (\`classes_id\`) REFERENCES \`classes\`(\`id\`) ON UPDATE no action ON DELETE cascade,
  	FOREIGN KEY (\`testimonials_id\`) REFERENCES \`testimonials\`(\`id\`) ON UPDATE no action ON DELETE cascade,
  	FOREIGN KEY (\`announcements_id\`) REFERENCES \`announcements\`(\`id\`) ON UPDATE no action ON DELETE cascade,
  	FOREIGN KEY (\`gallery_id\`) REFERENCES \`gallery\`(\`id\`) ON UPDATE no action ON DELETE cascade,
  	FOREIGN KEY (\`events_id\`) REFERENCES \`events\`(\`id\`) ON UPDATE no action ON DELETE cascade,
  	FOREIGN KEY (\`articles_id\`) REFERENCES \`articles\`(\`id\`) ON UPDATE no action ON DELETE cascade,
  	FOREIGN KEY (\`users_id\`) REFERENCES \`users\`(\`id\`) ON UPDATE no action ON DELETE cascade
  );
  `)
  await db.run(sql`CREATE INDEX \`payload_locked_documents_rels_order_idx\` ON \`payload_locked_documents_rels\` (\`order\`);`)
  await db.run(sql`CREATE INDEX \`payload_locked_documents_rels_parent_idx\` ON \`payload_locked_documents_rels\` (\`parent_id\`);`)
  await db.run(sql`CREATE INDEX \`payload_locked_documents_rels_path_idx\` ON \`payload_locked_documents_rels\` (\`path\`);`)
  await db.run(sql`CREATE INDEX \`payload_locked_documents_rels_media_id_idx\` ON \`payload_locked_documents_rels\` (\`media_id\`);`)
  await db.run(sql`CREATE INDEX \`payload_locked_documents_rels_classes_id_idx\` ON \`payload_locked_documents_rels\` (\`classes_id\`);`)
  await db.run(sql`CREATE INDEX \`payload_locked_documents_rels_testimonials_id_idx\` ON \`payload_locked_documents_rels\` (\`testimonials_id\`);`)
  await db.run(sql`CREATE INDEX \`payload_locked_documents_rels_announcements_id_idx\` ON \`payload_locked_documents_rels\` (\`announcements_id\`);`)
  await db.run(sql`CREATE INDEX \`payload_locked_documents_rels_gallery_id_idx\` ON \`payload_locked_documents_rels\` (\`gallery_id\`);`)
  await db.run(sql`CREATE INDEX \`payload_locked_documents_rels_events_id_idx\` ON \`payload_locked_documents_rels\` (\`events_id\`);`)
  await db.run(sql`CREATE INDEX \`payload_locked_documents_rels_articles_id_idx\` ON \`payload_locked_documents_rels\` (\`articles_id\`);`)
  await db.run(sql`CREATE INDEX \`payload_locked_documents_rels_users_id_idx\` ON \`payload_locked_documents_rels\` (\`users_id\`);`)
  await db.run(sql`CREATE TABLE \`payload_preferences\` (
  	\`id\` integer PRIMARY KEY NOT NULL,
  	\`key\` text,
  	\`value\` text,
  	\`updated_at\` text DEFAULT (strftime('%Y-%m-%dT%H:%M:%fZ', 'now')) NOT NULL,
  	\`created_at\` text DEFAULT (strftime('%Y-%m-%dT%H:%M:%fZ', 'now')) NOT NULL
  );
  `)
  await db.run(sql`CREATE INDEX \`payload_preferences_key_idx\` ON \`payload_preferences\` (\`key\`);`)
  await db.run(sql`CREATE INDEX \`payload_preferences_updated_at_idx\` ON \`payload_preferences\` (\`updated_at\`);`)
  await db.run(sql`CREATE INDEX \`payload_preferences_created_at_idx\` ON \`payload_preferences\` (\`created_at\`);`)
  await db.run(sql`CREATE TABLE \`payload_preferences_rels\` (
  	\`id\` integer PRIMARY KEY NOT NULL,
  	\`order\` integer,
  	\`parent_id\` integer NOT NULL,
  	\`path\` text NOT NULL,
  	\`users_id\` integer,
  	FOREIGN KEY (\`parent_id\`) REFERENCES \`payload_preferences\`(\`id\`) ON UPDATE no action ON DELETE cascade,
  	FOREIGN KEY (\`users_id\`) REFERENCES \`users\`(\`id\`) ON UPDATE no action ON DELETE cascade
  );
  `)
  await db.run(sql`CREATE INDEX \`payload_preferences_rels_order_idx\` ON \`payload_preferences_rels\` (\`order\`);`)
  await db.run(sql`CREATE INDEX \`payload_preferences_rels_parent_idx\` ON \`payload_preferences_rels\` (\`parent_id\`);`)
  await db.run(sql`CREATE INDEX \`payload_preferences_rels_path_idx\` ON \`payload_preferences_rels\` (\`path\`);`)
  await db.run(sql`CREATE INDEX \`payload_preferences_rels_users_id_idx\` ON \`payload_preferences_rels\` (\`users_id\`);`)
  await db.run(sql`CREATE TABLE \`payload_migrations\` (
  	\`id\` integer PRIMARY KEY NOT NULL,
  	\`name\` text,
  	\`batch\` numeric,
  	\`updated_at\` text DEFAULT (strftime('%Y-%m-%dT%H:%M:%fZ', 'now')) NOT NULL,
  	\`created_at\` text DEFAULT (strftime('%Y-%m-%dT%H:%M:%fZ', 'now')) NOT NULL
  );
  `)
  await db.run(sql`CREATE INDEX \`payload_migrations_updated_at_idx\` ON \`payload_migrations\` (\`updated_at\`);`)
  await db.run(sql`CREATE INDEX \`payload_migrations_created_at_idx\` ON \`payload_migrations\` (\`created_at\`);`)
  await db.run(sql`CREATE TABLE \`home_facts\` (
  	\`_order\` integer NOT NULL,
  	\`_parent_id\` integer NOT NULL,
  	\`id\` text PRIMARY KEY NOT NULL,
  	\`title\` text,
  	\`text\` text,
  	FOREIGN KEY (\`_parent_id\`) REFERENCES \`home\`(\`id\`) ON UPDATE no action ON DELETE cascade
  );
  `)
  await db.run(sql`CREATE INDEX \`home_facts_order_idx\` ON \`home_facts\` (\`_order\`);`)
  await db.run(sql`CREATE INDEX \`home_facts_parent_id_idx\` ON \`home_facts\` (\`_parent_id\`);`)
  await db.run(sql`CREATE TABLE \`home_daycare_points\` (
  	\`_order\` integer NOT NULL,
  	\`_parent_id\` integer NOT NULL,
  	\`id\` text PRIMARY KEY NOT NULL,
  	\`text\` text,
  	FOREIGN KEY (\`_parent_id\`) REFERENCES \`home\`(\`id\`) ON UPDATE no action ON DELETE cascade
  );
  `)
  await db.run(sql`CREATE INDEX \`home_daycare_points_order_idx\` ON \`home_daycare_points\` (\`_order\`);`)
  await db.run(sql`CREATE INDEX \`home_daycare_points_parent_id_idx\` ON \`home_daycare_points\` (\`_parent_id\`);`)
  await db.run(sql`CREATE TABLE \`home_morning_items\` (
  	\`_order\` integer NOT NULL,
  	\`_parent_id\` integer NOT NULL,
  	\`id\` text PRIMARY KEY NOT NULL,
  	\`time\` text,
  	\`title\` text,
  	\`text\` text,
  	FOREIGN KEY (\`_parent_id\`) REFERENCES \`home\`(\`id\`) ON UPDATE no action ON DELETE cascade
  );
  `)
  await db.run(sql`CREATE INDEX \`home_morning_items_order_idx\` ON \`home_morning_items\` (\`_order\`);`)
  await db.run(sql`CREATE INDEX \`home_morning_items_parent_id_idx\` ON \`home_morning_items\` (\`_parent_id\`);`)
  await db.run(sql`CREATE TABLE \`home_spaces_photos\` (
  	\`_order\` integer NOT NULL,
  	\`_parent_id\` integer NOT NULL,
  	\`id\` text PRIMARY KEY NOT NULL,
  	\`photo_id\` integer,
  	FOREIGN KEY (\`photo_id\`) REFERENCES \`media\`(\`id\`) ON UPDATE no action ON DELETE set null,
  	FOREIGN KEY (\`_parent_id\`) REFERENCES \`home\`(\`id\`) ON UPDATE no action ON DELETE cascade
  );
  `)
  await db.run(sql`CREATE INDEX \`home_spaces_photos_order_idx\` ON \`home_spaces_photos\` (\`_order\`);`)
  await db.run(sql`CREATE INDEX \`home_spaces_photos_parent_id_idx\` ON \`home_spaces_photos\` (\`_parent_id\`);`)
  await db.run(sql`CREATE INDEX \`home_spaces_photos_photo_idx\` ON \`home_spaces_photos\` (\`photo_id\`);`)
  await db.run(sql`CREATE TABLE \`home_visit_steps\` (
  	\`_order\` integer NOT NULL,
  	\`_parent_id\` integer NOT NULL,
  	\`id\` text PRIMARY KEY NOT NULL,
  	\`title\` text,
  	\`text\` text,
  	FOREIGN KEY (\`_parent_id\`) REFERENCES \`home\`(\`id\`) ON UPDATE no action ON DELETE cascade
  );
  `)
  await db.run(sql`CREATE INDEX \`home_visit_steps_order_idx\` ON \`home_visit_steps\` (\`_order\`);`)
  await db.run(sql`CREATE INDEX \`home_visit_steps_parent_id_idx\` ON \`home_visit_steps\` (\`_parent_id\`);`)
  await db.run(sql`CREATE TABLE \`home\` (
  	\`id\` integer PRIMARY KEY NOT NULL,
  	\`hero_title\` text,
  	\`hero_highlight\` text,
  	\`hero_text\` text,
  	\`hero_photo_id\` integer,
  	\`hero_second_photo_id\` integer,
  	\`smart_heading\` text,
  	\`smart_text\` text,
  	\`classes_heading\` text,
  	\`classes_text\` text,
  	\`daycare_heading\` text,
  	\`daycare_text\` text,
  	\`daycare_photo_id\` integer,
  	\`morning_heading\` text,
  	\`spaces_heading\` text,
  	\`parents_heading\` text,
  	\`visit_heading\` text,
  	\`seo_title\` text,
  	\`seo_description\` text,
  	\`_status\` text DEFAULT 'draft',
  	\`updated_at\` text,
  	\`created_at\` text,
  	FOREIGN KEY (\`hero_photo_id\`) REFERENCES \`media\`(\`id\`) ON UPDATE no action ON DELETE set null,
  	FOREIGN KEY (\`hero_second_photo_id\`) REFERENCES \`media\`(\`id\`) ON UPDATE no action ON DELETE set null,
  	FOREIGN KEY (\`daycare_photo_id\`) REFERENCES \`media\`(\`id\`) ON UPDATE no action ON DELETE set null
  );
  `)
  await db.run(sql`CREATE INDEX \`home_hero_hero_photo_idx\` ON \`home\` (\`hero_photo_id\`);`)
  await db.run(sql`CREATE INDEX \`home_hero_hero_second_photo_idx\` ON \`home\` (\`hero_second_photo_id\`);`)
  await db.run(sql`CREATE INDEX \`home_daycare_daycare_photo_idx\` ON \`home\` (\`daycare_photo_id\`);`)
  await db.run(sql`CREATE INDEX \`home__status_idx\` ON \`home\` (\`_status\`);`)
  await db.run(sql`CREATE TABLE \`_home_v_version_facts\` (
  	\`_order\` integer NOT NULL,
  	\`_parent_id\` integer NOT NULL,
  	\`id\` integer PRIMARY KEY NOT NULL,
  	\`title\` text,
  	\`text\` text,
  	\`_uuid\` text,
  	FOREIGN KEY (\`_parent_id\`) REFERENCES \`_home_v\`(\`id\`) ON UPDATE no action ON DELETE cascade
  );
  `)
  await db.run(sql`CREATE INDEX \`_home_v_version_facts_order_idx\` ON \`_home_v_version_facts\` (\`_order\`);`)
  await db.run(sql`CREATE INDEX \`_home_v_version_facts_parent_id_idx\` ON \`_home_v_version_facts\` (\`_parent_id\`);`)
  await db.run(sql`CREATE TABLE \`_home_v_version_daycare_points\` (
  	\`_order\` integer NOT NULL,
  	\`_parent_id\` integer NOT NULL,
  	\`id\` integer PRIMARY KEY NOT NULL,
  	\`text\` text,
  	\`_uuid\` text,
  	FOREIGN KEY (\`_parent_id\`) REFERENCES \`_home_v\`(\`id\`) ON UPDATE no action ON DELETE cascade
  );
  `)
  await db.run(sql`CREATE INDEX \`_home_v_version_daycare_points_order_idx\` ON \`_home_v_version_daycare_points\` (\`_order\`);`)
  await db.run(sql`CREATE INDEX \`_home_v_version_daycare_points_parent_id_idx\` ON \`_home_v_version_daycare_points\` (\`_parent_id\`);`)
  await db.run(sql`CREATE TABLE \`_home_v_version_morning_items\` (
  	\`_order\` integer NOT NULL,
  	\`_parent_id\` integer NOT NULL,
  	\`id\` integer PRIMARY KEY NOT NULL,
  	\`time\` text,
  	\`title\` text,
  	\`text\` text,
  	\`_uuid\` text,
  	FOREIGN KEY (\`_parent_id\`) REFERENCES \`_home_v\`(\`id\`) ON UPDATE no action ON DELETE cascade
  );
  `)
  await db.run(sql`CREATE INDEX \`_home_v_version_morning_items_order_idx\` ON \`_home_v_version_morning_items\` (\`_order\`);`)
  await db.run(sql`CREATE INDEX \`_home_v_version_morning_items_parent_id_idx\` ON \`_home_v_version_morning_items\` (\`_parent_id\`);`)
  await db.run(sql`CREATE TABLE \`_home_v_version_spaces_photos\` (
  	\`_order\` integer NOT NULL,
  	\`_parent_id\` integer NOT NULL,
  	\`id\` integer PRIMARY KEY NOT NULL,
  	\`photo_id\` integer,
  	\`_uuid\` text,
  	FOREIGN KEY (\`photo_id\`) REFERENCES \`media\`(\`id\`) ON UPDATE no action ON DELETE set null,
  	FOREIGN KEY (\`_parent_id\`) REFERENCES \`_home_v\`(\`id\`) ON UPDATE no action ON DELETE cascade
  );
  `)
  await db.run(sql`CREATE INDEX \`_home_v_version_spaces_photos_order_idx\` ON \`_home_v_version_spaces_photos\` (\`_order\`);`)
  await db.run(sql`CREATE INDEX \`_home_v_version_spaces_photos_parent_id_idx\` ON \`_home_v_version_spaces_photos\` (\`_parent_id\`);`)
  await db.run(sql`CREATE INDEX \`_home_v_version_spaces_photos_photo_idx\` ON \`_home_v_version_spaces_photos\` (\`photo_id\`);`)
  await db.run(sql`CREATE TABLE \`_home_v_version_visit_steps\` (
  	\`_order\` integer NOT NULL,
  	\`_parent_id\` integer NOT NULL,
  	\`id\` integer PRIMARY KEY NOT NULL,
  	\`title\` text,
  	\`text\` text,
  	\`_uuid\` text,
  	FOREIGN KEY (\`_parent_id\`) REFERENCES \`_home_v\`(\`id\`) ON UPDATE no action ON DELETE cascade
  );
  `)
  await db.run(sql`CREATE INDEX \`_home_v_version_visit_steps_order_idx\` ON \`_home_v_version_visit_steps\` (\`_order\`);`)
  await db.run(sql`CREATE INDEX \`_home_v_version_visit_steps_parent_id_idx\` ON \`_home_v_version_visit_steps\` (\`_parent_id\`);`)
  await db.run(sql`CREATE TABLE \`_home_v\` (
  	\`id\` integer PRIMARY KEY NOT NULL,
  	\`version_hero_title\` text,
  	\`version_hero_highlight\` text,
  	\`version_hero_text\` text,
  	\`version_hero_photo_id\` integer,
  	\`version_hero_second_photo_id\` integer,
  	\`version_smart_heading\` text,
  	\`version_smart_text\` text,
  	\`version_classes_heading\` text,
  	\`version_classes_text\` text,
  	\`version_daycare_heading\` text,
  	\`version_daycare_text\` text,
  	\`version_daycare_photo_id\` integer,
  	\`version_morning_heading\` text,
  	\`version_spaces_heading\` text,
  	\`version_parents_heading\` text,
  	\`version_visit_heading\` text,
  	\`version_seo_title\` text,
  	\`version_seo_description\` text,
  	\`version__status\` text DEFAULT 'draft',
  	\`version_updated_at\` text,
  	\`version_created_at\` text,
  	\`created_at\` text DEFAULT (strftime('%Y-%m-%dT%H:%M:%fZ', 'now')) NOT NULL,
  	\`updated_at\` text DEFAULT (strftime('%Y-%m-%dT%H:%M:%fZ', 'now')) NOT NULL,
  	\`latest\` integer,
  	FOREIGN KEY (\`version_hero_photo_id\`) REFERENCES \`media\`(\`id\`) ON UPDATE no action ON DELETE set null,
  	FOREIGN KEY (\`version_hero_second_photo_id\`) REFERENCES \`media\`(\`id\`) ON UPDATE no action ON DELETE set null,
  	FOREIGN KEY (\`version_daycare_photo_id\`) REFERENCES \`media\`(\`id\`) ON UPDATE no action ON DELETE set null
  );
  `)
  await db.run(sql`CREATE INDEX \`_home_v_version_hero_version_hero_photo_idx\` ON \`_home_v\` (\`version_hero_photo_id\`);`)
  await db.run(sql`CREATE INDEX \`_home_v_version_hero_version_hero_second_photo_idx\` ON \`_home_v\` (\`version_hero_second_photo_id\`);`)
  await db.run(sql`CREATE INDEX \`_home_v_version_daycare_version_daycare_photo_idx\` ON \`_home_v\` (\`version_daycare_photo_id\`);`)
  await db.run(sql`CREATE INDEX \`_home_v_version_version__status_idx\` ON \`_home_v\` (\`version__status\`);`)
  await db.run(sql`CREATE INDEX \`_home_v_created_at_idx\` ON \`_home_v\` (\`created_at\`);`)
  await db.run(sql`CREATE INDEX \`_home_v_updated_at_idx\` ON \`_home_v\` (\`updated_at\`);`)
  await db.run(sql`CREATE INDEX \`_home_v_latest_idx\` ON \`_home_v\` (\`latest\`);`)
  await db.run(sql`CREATE TABLE \`about_values_items\` (
  	\`_order\` integer NOT NULL,
  	\`_parent_id\` integer NOT NULL,
  	\`id\` text PRIMARY KEY NOT NULL,
  	\`title\` text,
  	\`text\` text,
  	FOREIGN KEY (\`_parent_id\`) REFERENCES \`about\`(\`id\`) ON UPDATE no action ON DELETE cascade
  );
  `)
  await db.run(sql`CREATE INDEX \`about_values_items_order_idx\` ON \`about_values_items\` (\`_order\`);`)
  await db.run(sql`CREATE INDEX \`about_values_items_parent_id_idx\` ON \`about_values_items\` (\`_parent_id\`);`)
  await db.run(sql`CREATE TABLE \`about\` (
  	\`id\` integer PRIMARY KEY NOT NULL,
  	\`hero_title\` text,
  	\`hero_highlight\` text,
  	\`hero_text\` text,
  	\`hero_photo_id\` integer,
  	\`story_heading\` text,
  	\`story_text\` text,
  	\`vision_heading\` text,
  	\`vision_text\` text,
  	\`mission_heading\` text,
  	\`mission_text\` text,
  	\`founder_heading\` text,
  	\`founder_text\` text,
  	\`founder_name\` text,
  	\`founder_role\` text,
  	\`founder_photo_id\` integer,
  	\`founder_open_question\` text,
  	\`values_heading\` text,
  	\`commitment_heading\` text,
  	\`commitment_text\` text,
  	\`invite_heading\` text,
  	\`invite_text\` text,
  	\`seo_title\` text,
  	\`seo_description\` text,
  	\`_status\` text DEFAULT 'draft',
  	\`updated_at\` text,
  	\`created_at\` text,
  	FOREIGN KEY (\`hero_photo_id\`) REFERENCES \`media\`(\`id\`) ON UPDATE no action ON DELETE set null,
  	FOREIGN KEY (\`founder_photo_id\`) REFERENCES \`media\`(\`id\`) ON UPDATE no action ON DELETE set null
  );
  `)
  await db.run(sql`CREATE INDEX \`about_hero_hero_photo_idx\` ON \`about\` (\`hero_photo_id\`);`)
  await db.run(sql`CREATE INDEX \`about_founder_founder_photo_idx\` ON \`about\` (\`founder_photo_id\`);`)
  await db.run(sql`CREATE INDEX \`about__status_idx\` ON \`about\` (\`_status\`);`)
  await db.run(sql`CREATE TABLE \`_about_v_version_values_items\` (
  	\`_order\` integer NOT NULL,
  	\`_parent_id\` integer NOT NULL,
  	\`id\` integer PRIMARY KEY NOT NULL,
  	\`title\` text,
  	\`text\` text,
  	\`_uuid\` text,
  	FOREIGN KEY (\`_parent_id\`) REFERENCES \`_about_v\`(\`id\`) ON UPDATE no action ON DELETE cascade
  );
  `)
  await db.run(sql`CREATE INDEX \`_about_v_version_values_items_order_idx\` ON \`_about_v_version_values_items\` (\`_order\`);`)
  await db.run(sql`CREATE INDEX \`_about_v_version_values_items_parent_id_idx\` ON \`_about_v_version_values_items\` (\`_parent_id\`);`)
  await db.run(sql`CREATE TABLE \`_about_v\` (
  	\`id\` integer PRIMARY KEY NOT NULL,
  	\`version_hero_title\` text,
  	\`version_hero_highlight\` text,
  	\`version_hero_text\` text,
  	\`version_hero_photo_id\` integer,
  	\`version_story_heading\` text,
  	\`version_story_text\` text,
  	\`version_vision_heading\` text,
  	\`version_vision_text\` text,
  	\`version_mission_heading\` text,
  	\`version_mission_text\` text,
  	\`version_founder_heading\` text,
  	\`version_founder_text\` text,
  	\`version_founder_name\` text,
  	\`version_founder_role\` text,
  	\`version_founder_photo_id\` integer,
  	\`version_founder_open_question\` text,
  	\`version_values_heading\` text,
  	\`version_commitment_heading\` text,
  	\`version_commitment_text\` text,
  	\`version_invite_heading\` text,
  	\`version_invite_text\` text,
  	\`version_seo_title\` text,
  	\`version_seo_description\` text,
  	\`version__status\` text DEFAULT 'draft',
  	\`version_updated_at\` text,
  	\`version_created_at\` text,
  	\`created_at\` text DEFAULT (strftime('%Y-%m-%dT%H:%M:%fZ', 'now')) NOT NULL,
  	\`updated_at\` text DEFAULT (strftime('%Y-%m-%dT%H:%M:%fZ', 'now')) NOT NULL,
  	\`latest\` integer,
  	FOREIGN KEY (\`version_hero_photo_id\`) REFERENCES \`media\`(\`id\`) ON UPDATE no action ON DELETE set null,
  	FOREIGN KEY (\`version_founder_photo_id\`) REFERENCES \`media\`(\`id\`) ON UPDATE no action ON DELETE set null
  );
  `)
  await db.run(sql`CREATE INDEX \`_about_v_version_hero_version_hero_photo_idx\` ON \`_about_v\` (\`version_hero_photo_id\`);`)
  await db.run(sql`CREATE INDEX \`_about_v_version_founder_version_founder_photo_idx\` ON \`_about_v\` (\`version_founder_photo_id\`);`)
  await db.run(sql`CREATE INDEX \`_about_v_version_version__status_idx\` ON \`_about_v\` (\`version__status\`);`)
  await db.run(sql`CREATE INDEX \`_about_v_created_at_idx\` ON \`_about_v\` (\`created_at\`);`)
  await db.run(sql`CREATE INDEX \`_about_v_updated_at_idx\` ON \`_about_v\` (\`updated_at\`);`)
  await db.run(sql`CREATE INDEX \`_about_v_latest_idx\` ON \`_about_v\` (\`latest\`);`)
  await db.run(sql`CREATE TABLE \`curriculum_smart_items\` (
  	\`_order\` integer NOT NULL,
  	\`_parent_id\` integer NOT NULL,
  	\`id\` text PRIMARY KEY NOT NULL,
  	\`icon\` text,
  	\`name\` text,
  	\`formal\` text,
  	\`activity\` text,
  	\`seen\` text,
  	FOREIGN KEY (\`_parent_id\`) REFERENCES \`curriculum\`(\`id\`) ON UPDATE no action ON DELETE cascade
  );
  `)
  await db.run(sql`CREATE INDEX \`curriculum_smart_items_order_idx\` ON \`curriculum_smart_items\` (\`_order\`);`)
  await db.run(sql`CREATE INDEX \`curriculum_smart_items_parent_id_idx\` ON \`curriculum_smart_items\` (\`_parent_id\`);`)
  await db.run(sql`CREATE TABLE \`curriculum_feelings_points\` (
  	\`_order\` integer NOT NULL,
  	\`_parent_id\` integer NOT NULL,
  	\`id\` text PRIMARY KEY NOT NULL,
  	\`text\` text,
  	FOREIGN KEY (\`_parent_id\`) REFERENCES \`curriculum\`(\`id\`) ON UPDATE no action ON DELETE cascade
  );
  `)
  await db.run(sql`CREATE INDEX \`curriculum_feelings_points_order_idx\` ON \`curriculum_feelings_points\` (\`_order\`);`)
  await db.run(sql`CREATE INDEX \`curriculum_feelings_points_parent_id_idx\` ON \`curriculum_feelings_points\` (\`_parent_id\`);`)
  await db.run(sql`CREATE TABLE \`curriculum_growth_items\` (
  	\`_order\` integer NOT NULL,
  	\`_parent_id\` integer NOT NULL,
  	\`id\` text PRIMARY KEY NOT NULL,
  	\`title\` text,
  	\`text\` text,
  	FOREIGN KEY (\`_parent_id\`) REFERENCES \`curriculum\`(\`id\`) ON UPDATE no action ON DELETE cascade
  );
  `)
  await db.run(sql`CREATE INDEX \`curriculum_growth_items_order_idx\` ON \`curriculum_growth_items\` (\`_order\`);`)
  await db.run(sql`CREATE INDEX \`curriculum_growth_items_parent_id_idx\` ON \`curriculum_growth_items\` (\`_parent_id\`);`)
  await db.run(sql`CREATE TABLE \`curriculum_teaching_items\` (
  	\`_order\` integer NOT NULL,
  	\`_parent_id\` integer NOT NULL,
  	\`id\` text PRIMARY KEY NOT NULL,
  	\`title\` text,
  	\`text\` text,
  	FOREIGN KEY (\`_parent_id\`) REFERENCES \`curriculum\`(\`id\`) ON UPDATE no action ON DELETE cascade
  );
  `)
  await db.run(sql`CREATE INDEX \`curriculum_teaching_items_order_idx\` ON \`curriculum_teaching_items\` (\`_order\`);`)
  await db.run(sql`CREATE INDEX \`curriculum_teaching_items_parent_id_idx\` ON \`curriculum_teaching_items\` (\`_parent_id\`);`)
  await db.run(sql`CREATE TABLE \`curriculum\` (
  	\`id\` integer PRIMARY KEY NOT NULL,
  	\`hero_title\` text,
  	\`hero_highlight\` text,
  	\`hero_text\` text,
  	\`hero_photo_id\` integer,
  	\`smart_heading\` text,
  	\`smart_text\` text,
  	\`feelings_heading\` text,
  	\`feelings_text\` text,
  	\`growth_heading\` text,
  	\`teaching_heading\` text,
  	\`invite_heading\` text,
  	\`invite_text\` text,
  	\`seo_title\` text,
  	\`seo_description\` text,
  	\`_status\` text DEFAULT 'draft',
  	\`updated_at\` text,
  	\`created_at\` text,
  	FOREIGN KEY (\`hero_photo_id\`) REFERENCES \`media\`(\`id\`) ON UPDATE no action ON DELETE set null
  );
  `)
  await db.run(sql`CREATE INDEX \`curriculum_hero_hero_photo_idx\` ON \`curriculum\` (\`hero_photo_id\`);`)
  await db.run(sql`CREATE INDEX \`curriculum__status_idx\` ON \`curriculum\` (\`_status\`);`)
  await db.run(sql`CREATE TABLE \`_curriculum_v_version_smart_items\` (
  	\`_order\` integer NOT NULL,
  	\`_parent_id\` integer NOT NULL,
  	\`id\` integer PRIMARY KEY NOT NULL,
  	\`icon\` text,
  	\`name\` text,
  	\`formal\` text,
  	\`activity\` text,
  	\`seen\` text,
  	\`_uuid\` text,
  	FOREIGN KEY (\`_parent_id\`) REFERENCES \`_curriculum_v\`(\`id\`) ON UPDATE no action ON DELETE cascade
  );
  `)
  await db.run(sql`CREATE INDEX \`_curriculum_v_version_smart_items_order_idx\` ON \`_curriculum_v_version_smart_items\` (\`_order\`);`)
  await db.run(sql`CREATE INDEX \`_curriculum_v_version_smart_items_parent_id_idx\` ON \`_curriculum_v_version_smart_items\` (\`_parent_id\`);`)
  await db.run(sql`CREATE TABLE \`_curriculum_v_version_feelings_points\` (
  	\`_order\` integer NOT NULL,
  	\`_parent_id\` integer NOT NULL,
  	\`id\` integer PRIMARY KEY NOT NULL,
  	\`text\` text,
  	\`_uuid\` text,
  	FOREIGN KEY (\`_parent_id\`) REFERENCES \`_curriculum_v\`(\`id\`) ON UPDATE no action ON DELETE cascade
  );
  `)
  await db.run(sql`CREATE INDEX \`_curriculum_v_version_feelings_points_order_idx\` ON \`_curriculum_v_version_feelings_points\` (\`_order\`);`)
  await db.run(sql`CREATE INDEX \`_curriculum_v_version_feelings_points_parent_id_idx\` ON \`_curriculum_v_version_feelings_points\` (\`_parent_id\`);`)
  await db.run(sql`CREATE TABLE \`_curriculum_v_version_growth_items\` (
  	\`_order\` integer NOT NULL,
  	\`_parent_id\` integer NOT NULL,
  	\`id\` integer PRIMARY KEY NOT NULL,
  	\`title\` text,
  	\`text\` text,
  	\`_uuid\` text,
  	FOREIGN KEY (\`_parent_id\`) REFERENCES \`_curriculum_v\`(\`id\`) ON UPDATE no action ON DELETE cascade
  );
  `)
  await db.run(sql`CREATE INDEX \`_curriculum_v_version_growth_items_order_idx\` ON \`_curriculum_v_version_growth_items\` (\`_order\`);`)
  await db.run(sql`CREATE INDEX \`_curriculum_v_version_growth_items_parent_id_idx\` ON \`_curriculum_v_version_growth_items\` (\`_parent_id\`);`)
  await db.run(sql`CREATE TABLE \`_curriculum_v_version_teaching_items\` (
  	\`_order\` integer NOT NULL,
  	\`_parent_id\` integer NOT NULL,
  	\`id\` integer PRIMARY KEY NOT NULL,
  	\`title\` text,
  	\`text\` text,
  	\`_uuid\` text,
  	FOREIGN KEY (\`_parent_id\`) REFERENCES \`_curriculum_v\`(\`id\`) ON UPDATE no action ON DELETE cascade
  );
  `)
  await db.run(sql`CREATE INDEX \`_curriculum_v_version_teaching_items_order_idx\` ON \`_curriculum_v_version_teaching_items\` (\`_order\`);`)
  await db.run(sql`CREATE INDEX \`_curriculum_v_version_teaching_items_parent_id_idx\` ON \`_curriculum_v_version_teaching_items\` (\`_parent_id\`);`)
  await db.run(sql`CREATE TABLE \`_curriculum_v\` (
  	\`id\` integer PRIMARY KEY NOT NULL,
  	\`version_hero_title\` text,
  	\`version_hero_highlight\` text,
  	\`version_hero_text\` text,
  	\`version_hero_photo_id\` integer,
  	\`version_smart_heading\` text,
  	\`version_smart_text\` text,
  	\`version_feelings_heading\` text,
  	\`version_feelings_text\` text,
  	\`version_growth_heading\` text,
  	\`version_teaching_heading\` text,
  	\`version_invite_heading\` text,
  	\`version_invite_text\` text,
  	\`version_seo_title\` text,
  	\`version_seo_description\` text,
  	\`version__status\` text DEFAULT 'draft',
  	\`version_updated_at\` text,
  	\`version_created_at\` text,
  	\`created_at\` text DEFAULT (strftime('%Y-%m-%dT%H:%M:%fZ', 'now')) NOT NULL,
  	\`updated_at\` text DEFAULT (strftime('%Y-%m-%dT%H:%M:%fZ', 'now')) NOT NULL,
  	\`latest\` integer,
  	FOREIGN KEY (\`version_hero_photo_id\`) REFERENCES \`media\`(\`id\`) ON UPDATE no action ON DELETE set null
  );
  `)
  await db.run(sql`CREATE INDEX \`_curriculum_v_version_hero_version_hero_photo_idx\` ON \`_curriculum_v\` (\`version_hero_photo_id\`);`)
  await db.run(sql`CREATE INDEX \`_curriculum_v_version_version__status_idx\` ON \`_curriculum_v\` (\`version__status\`);`)
  await db.run(sql`CREATE INDEX \`_curriculum_v_created_at_idx\` ON \`_curriculum_v\` (\`created_at\`);`)
  await db.run(sql`CREATE INDEX \`_curriculum_v_updated_at_idx\` ON \`_curriculum_v\` (\`updated_at\`);`)
  await db.run(sql`CREATE INDEX \`_curriculum_v_latest_idx\` ON \`_curriculum_v\` (\`latest\`);`)
  await db.run(sql`CREATE TABLE \`programs_page_enrichment_items\` (
  	\`_order\` integer NOT NULL,
  	\`_parent_id\` integer NOT NULL,
  	\`id\` text PRIMARY KEY NOT NULL,
  	\`title\` text,
  	\`text\` text,
  	FOREIGN KEY (\`_parent_id\`) REFERENCES \`programs_page\`(\`id\`) ON UPDATE no action ON DELETE cascade
  );
  `)
  await db.run(sql`CREATE INDEX \`programs_page_enrichment_items_order_idx\` ON \`programs_page_enrichment_items\` (\`_order\`);`)
  await db.run(sql`CREATE INDEX \`programs_page_enrichment_items_parent_id_idx\` ON \`programs_page_enrichment_items\` (\`_parent_id\`);`)
  await db.run(sql`CREATE TABLE \`programs_page\` (
  	\`id\` integer PRIMARY KEY NOT NULL,
  	\`hero_title\` text,
  	\`hero_highlight\` text,
  	\`hero_text\` text,
  	\`hero_photo_id\` integer,
  	\`classes_heading\` text,
  	\`daycare_heading\` text,
  	\`daycare_text\` text,
  	\`enrichment_heading\` text,
  	\`enrichment_text\` text,
  	\`enrichment_open_question\` text,
  	\`invite_heading\` text,
  	\`invite_text\` text,
  	\`seo_title\` text,
  	\`seo_description\` text,
  	\`_status\` text DEFAULT 'draft',
  	\`updated_at\` text,
  	\`created_at\` text,
  	FOREIGN KEY (\`hero_photo_id\`) REFERENCES \`media\`(\`id\`) ON UPDATE no action ON DELETE set null
  );
  `)
  await db.run(sql`CREATE INDEX \`programs_page_hero_hero_photo_idx\` ON \`programs_page\` (\`hero_photo_id\`);`)
  await db.run(sql`CREATE INDEX \`programs_page__status_idx\` ON \`programs_page\` (\`_status\`);`)
  await db.run(sql`CREATE TABLE \`_programs_page_v_version_enrichment_items\` (
  	\`_order\` integer NOT NULL,
  	\`_parent_id\` integer NOT NULL,
  	\`id\` integer PRIMARY KEY NOT NULL,
  	\`title\` text,
  	\`text\` text,
  	\`_uuid\` text,
  	FOREIGN KEY (\`_parent_id\`) REFERENCES \`_programs_page_v\`(\`id\`) ON UPDATE no action ON DELETE cascade
  );
  `)
  await db.run(sql`CREATE INDEX \`_programs_page_v_version_enrichment_items_order_idx\` ON \`_programs_page_v_version_enrichment_items\` (\`_order\`);`)
  await db.run(sql`CREATE INDEX \`_programs_page_v_version_enrichment_items_parent_id_idx\` ON \`_programs_page_v_version_enrichment_items\` (\`_parent_id\`);`)
  await db.run(sql`CREATE TABLE \`_programs_page_v\` (
  	\`id\` integer PRIMARY KEY NOT NULL,
  	\`version_hero_title\` text,
  	\`version_hero_highlight\` text,
  	\`version_hero_text\` text,
  	\`version_hero_photo_id\` integer,
  	\`version_classes_heading\` text,
  	\`version_daycare_heading\` text,
  	\`version_daycare_text\` text,
  	\`version_enrichment_heading\` text,
  	\`version_enrichment_text\` text,
  	\`version_enrichment_open_question\` text,
  	\`version_invite_heading\` text,
  	\`version_invite_text\` text,
  	\`version_seo_title\` text,
  	\`version_seo_description\` text,
  	\`version__status\` text DEFAULT 'draft',
  	\`version_updated_at\` text,
  	\`version_created_at\` text,
  	\`created_at\` text DEFAULT (strftime('%Y-%m-%dT%H:%M:%fZ', 'now')) NOT NULL,
  	\`updated_at\` text DEFAULT (strftime('%Y-%m-%dT%H:%M:%fZ', 'now')) NOT NULL,
  	\`latest\` integer,
  	FOREIGN KEY (\`version_hero_photo_id\`) REFERENCES \`media\`(\`id\`) ON UPDATE no action ON DELETE set null
  );
  `)
  await db.run(sql`CREATE INDEX \`_programs_page_v_version_hero_version_hero_photo_idx\` ON \`_programs_page_v\` (\`version_hero_photo_id\`);`)
  await db.run(sql`CREATE INDEX \`_programs_page_v_version_version__status_idx\` ON \`_programs_page_v\` (\`version__status\`);`)
  await db.run(sql`CREATE INDEX \`_programs_page_v_created_at_idx\` ON \`_programs_page_v\` (\`created_at\`);`)
  await db.run(sql`CREATE INDEX \`_programs_page_v_updated_at_idx\` ON \`_programs_page_v\` (\`updated_at\`);`)
  await db.run(sql`CREATE INDEX \`_programs_page_v_latest_idx\` ON \`_programs_page_v\` (\`latest\`);`)
  await db.run(sql`CREATE TABLE \`daycare_day_items\` (
  	\`_order\` integer NOT NULL,
  	\`_parent_id\` integer NOT NULL,
  	\`id\` text PRIMARY KEY NOT NULL,
  	\`title\` text,
  	\`text\` text,
  	FOREIGN KEY (\`_parent_id\`) REFERENCES \`daycare\`(\`id\`) ON UPDATE no action ON DELETE cascade
  );
  `)
  await db.run(sql`CREATE INDEX \`daycare_day_items_order_idx\` ON \`daycare_day_items\` (\`_order\`);`)
  await db.run(sql`CREATE INDEX \`daycare_day_items_parent_id_idx\` ON \`daycare_day_items\` (\`_parent_id\`);`)
  await db.run(sql`CREATE TABLE \`daycare_safety_points\` (
  	\`_order\` integer NOT NULL,
  	\`_parent_id\` integer NOT NULL,
  	\`id\` text PRIMARY KEY NOT NULL,
  	\`text\` text,
  	FOREIGN KEY (\`_parent_id\`) REFERENCES \`daycare\`(\`id\`) ON UPDATE no action ON DELETE cascade
  );
  `)
  await db.run(sql`CREATE INDEX \`daycare_safety_points_order_idx\` ON \`daycare_safety_points\` (\`_order\`);`)
  await db.run(sql`CREATE INDEX \`daycare_safety_points_parent_id_idx\` ON \`daycare_safety_points\` (\`_parent_id\`);`)
  await db.run(sql`CREATE TABLE \`daycare_details_items\` (
  	\`_order\` integer NOT NULL,
  	\`_parent_id\` integer NOT NULL,
  	\`id\` text PRIMARY KEY NOT NULL,
  	\`title\` text,
  	\`question\` text,
  	\`answer\` text,
  	FOREIGN KEY (\`_parent_id\`) REFERENCES \`daycare\`(\`id\`) ON UPDATE no action ON DELETE cascade
  );
  `)
  await db.run(sql`CREATE INDEX \`daycare_details_items_order_idx\` ON \`daycare_details_items\` (\`_order\`);`)
  await db.run(sql`CREATE INDEX \`daycare_details_items_parent_id_idx\` ON \`daycare_details_items\` (\`_parent_id\`);`)
  await db.run(sql`CREATE TABLE \`daycare\` (
  	\`id\` integer PRIMARY KEY NOT NULL,
  	\`hero_title\` text,
  	\`hero_highlight\` text,
  	\`hero_text\` text,
  	\`hero_photo_id\` integer,
  	\`day_heading\` text,
  	\`safety_heading\` text,
  	\`safety_open_question\` text,
  	\`details_heading\` text,
  	\`invite_heading\` text,
  	\`invite_text\` text,
  	\`seo_title\` text,
  	\`seo_description\` text,
  	\`_status\` text DEFAULT 'draft',
  	\`updated_at\` text,
  	\`created_at\` text,
  	FOREIGN KEY (\`hero_photo_id\`) REFERENCES \`media\`(\`id\`) ON UPDATE no action ON DELETE set null
  );
  `)
  await db.run(sql`CREATE INDEX \`daycare_hero_hero_photo_idx\` ON \`daycare\` (\`hero_photo_id\`);`)
  await db.run(sql`CREATE INDEX \`daycare__status_idx\` ON \`daycare\` (\`_status\`);`)
  await db.run(sql`CREATE TABLE \`_daycare_v_version_day_items\` (
  	\`_order\` integer NOT NULL,
  	\`_parent_id\` integer NOT NULL,
  	\`id\` integer PRIMARY KEY NOT NULL,
  	\`title\` text,
  	\`text\` text,
  	\`_uuid\` text,
  	FOREIGN KEY (\`_parent_id\`) REFERENCES \`_daycare_v\`(\`id\`) ON UPDATE no action ON DELETE cascade
  );
  `)
  await db.run(sql`CREATE INDEX \`_daycare_v_version_day_items_order_idx\` ON \`_daycare_v_version_day_items\` (\`_order\`);`)
  await db.run(sql`CREATE INDEX \`_daycare_v_version_day_items_parent_id_idx\` ON \`_daycare_v_version_day_items\` (\`_parent_id\`);`)
  await db.run(sql`CREATE TABLE \`_daycare_v_version_safety_points\` (
  	\`_order\` integer NOT NULL,
  	\`_parent_id\` integer NOT NULL,
  	\`id\` integer PRIMARY KEY NOT NULL,
  	\`text\` text,
  	\`_uuid\` text,
  	FOREIGN KEY (\`_parent_id\`) REFERENCES \`_daycare_v\`(\`id\`) ON UPDATE no action ON DELETE cascade
  );
  `)
  await db.run(sql`CREATE INDEX \`_daycare_v_version_safety_points_order_idx\` ON \`_daycare_v_version_safety_points\` (\`_order\`);`)
  await db.run(sql`CREATE INDEX \`_daycare_v_version_safety_points_parent_id_idx\` ON \`_daycare_v_version_safety_points\` (\`_parent_id\`);`)
  await db.run(sql`CREATE TABLE \`_daycare_v_version_details_items\` (
  	\`_order\` integer NOT NULL,
  	\`_parent_id\` integer NOT NULL,
  	\`id\` integer PRIMARY KEY NOT NULL,
  	\`title\` text,
  	\`question\` text,
  	\`answer\` text,
  	\`_uuid\` text,
  	FOREIGN KEY (\`_parent_id\`) REFERENCES \`_daycare_v\`(\`id\`) ON UPDATE no action ON DELETE cascade
  );
  `)
  await db.run(sql`CREATE INDEX \`_daycare_v_version_details_items_order_idx\` ON \`_daycare_v_version_details_items\` (\`_order\`);`)
  await db.run(sql`CREATE INDEX \`_daycare_v_version_details_items_parent_id_idx\` ON \`_daycare_v_version_details_items\` (\`_parent_id\`);`)
  await db.run(sql`CREATE TABLE \`_daycare_v\` (
  	\`id\` integer PRIMARY KEY NOT NULL,
  	\`version_hero_title\` text,
  	\`version_hero_highlight\` text,
  	\`version_hero_text\` text,
  	\`version_hero_photo_id\` integer,
  	\`version_day_heading\` text,
  	\`version_safety_heading\` text,
  	\`version_safety_open_question\` text,
  	\`version_details_heading\` text,
  	\`version_invite_heading\` text,
  	\`version_invite_text\` text,
  	\`version_seo_title\` text,
  	\`version_seo_description\` text,
  	\`version__status\` text DEFAULT 'draft',
  	\`version_updated_at\` text,
  	\`version_created_at\` text,
  	\`created_at\` text DEFAULT (strftime('%Y-%m-%dT%H:%M:%fZ', 'now')) NOT NULL,
  	\`updated_at\` text DEFAULT (strftime('%Y-%m-%dT%H:%M:%fZ', 'now')) NOT NULL,
  	\`latest\` integer,
  	FOREIGN KEY (\`version_hero_photo_id\`) REFERENCES \`media\`(\`id\`) ON UPDATE no action ON DELETE set null
  );
  `)
  await db.run(sql`CREATE INDEX \`_daycare_v_version_hero_version_hero_photo_idx\` ON \`_daycare_v\` (\`version_hero_photo_id\`);`)
  await db.run(sql`CREATE INDEX \`_daycare_v_version_version__status_idx\` ON \`_daycare_v\` (\`version__status\`);`)
  await db.run(sql`CREATE INDEX \`_daycare_v_created_at_idx\` ON \`_daycare_v\` (\`created_at\`);`)
  await db.run(sql`CREATE INDEX \`_daycare_v_updated_at_idx\` ON \`_daycare_v\` (\`updated_at\`);`)
  await db.run(sql`CREATE INDEX \`_daycare_v_latest_idx\` ON \`_daycare_v\` (\`latest\`);`)
  await db.run(sql`CREATE TABLE \`campus_look_photos\` (
  	\`_order\` integer NOT NULL,
  	\`_parent_id\` integer NOT NULL,
  	\`id\` text PRIMARY KEY NOT NULL,
  	\`photo_id\` integer,
  	FOREIGN KEY (\`photo_id\`) REFERENCES \`media\`(\`id\`) ON UPDATE no action ON DELETE set null,
  	FOREIGN KEY (\`_parent_id\`) REFERENCES \`campus\`(\`id\`) ON UPDATE no action ON DELETE cascade
  );
  `)
  await db.run(sql`CREATE INDEX \`campus_look_photos_order_idx\` ON \`campus_look_photos\` (\`_order\`);`)
  await db.run(sql`CREATE INDEX \`campus_look_photos_parent_id_idx\` ON \`campus_look_photos\` (\`_parent_id\`);`)
  await db.run(sql`CREATE INDEX \`campus_look_photos_photo_idx\` ON \`campus_look_photos\` (\`photo_id\`);`)
  await db.run(sql`CREATE TABLE \`campus_spaces_items\` (
  	\`_order\` integer NOT NULL,
  	\`_parent_id\` integer NOT NULL,
  	\`id\` text PRIMARY KEY NOT NULL,
  	\`title\` text,
  	\`text\` text,
  	FOREIGN KEY (\`_parent_id\`) REFERENCES \`campus\`(\`id\`) ON UPDATE no action ON DELETE cascade
  );
  `)
  await db.run(sql`CREATE INDEX \`campus_spaces_items_order_idx\` ON \`campus_spaces_items\` (\`_order\`);`)
  await db.run(sql`CREATE INDEX \`campus_spaces_items_parent_id_idx\` ON \`campus_spaces_items\` (\`_parent_id\`);`)
  await db.run(sql`CREATE TABLE \`campus_safety_points\` (
  	\`_order\` integer NOT NULL,
  	\`_parent_id\` integer NOT NULL,
  	\`id\` text PRIMARY KEY NOT NULL,
  	\`text\` text,
  	FOREIGN KEY (\`_parent_id\`) REFERENCES \`campus\`(\`id\`) ON UPDATE no action ON DELETE cascade
  );
  `)
  await db.run(sql`CREATE INDEX \`campus_safety_points_order_idx\` ON \`campus_safety_points\` (\`_order\`);`)
  await db.run(sql`CREATE INDEX \`campus_safety_points_parent_id_idx\` ON \`campus_safety_points\` (\`_parent_id\`);`)
  await db.run(sql`CREATE TABLE \`campus\` (
  	\`id\` integer PRIMARY KEY NOT NULL,
  	\`hero_title\` text,
  	\`hero_highlight\` text,
  	\`hero_text\` text,
  	\`hero_photo_id\` integer,
  	\`look_heading\` text,
  	\`spaces_heading\` text,
  	\`spaces_open_question\` text,
  	\`safety_heading\` text,
  	\`safety_text\` text,
  	\`safety_open_question\` text,
  	\`invite_heading\` text,
  	\`invite_text\` text,
  	\`seo_title\` text,
  	\`seo_description\` text,
  	\`_status\` text DEFAULT 'draft',
  	\`updated_at\` text,
  	\`created_at\` text,
  	FOREIGN KEY (\`hero_photo_id\`) REFERENCES \`media\`(\`id\`) ON UPDATE no action ON DELETE set null
  );
  `)
  await db.run(sql`CREATE INDEX \`campus_hero_hero_photo_idx\` ON \`campus\` (\`hero_photo_id\`);`)
  await db.run(sql`CREATE INDEX \`campus__status_idx\` ON \`campus\` (\`_status\`);`)
  await db.run(sql`CREATE TABLE \`_campus_v_version_look_photos\` (
  	\`_order\` integer NOT NULL,
  	\`_parent_id\` integer NOT NULL,
  	\`id\` integer PRIMARY KEY NOT NULL,
  	\`photo_id\` integer,
  	\`_uuid\` text,
  	FOREIGN KEY (\`photo_id\`) REFERENCES \`media\`(\`id\`) ON UPDATE no action ON DELETE set null,
  	FOREIGN KEY (\`_parent_id\`) REFERENCES \`_campus_v\`(\`id\`) ON UPDATE no action ON DELETE cascade
  );
  `)
  await db.run(sql`CREATE INDEX \`_campus_v_version_look_photos_order_idx\` ON \`_campus_v_version_look_photos\` (\`_order\`);`)
  await db.run(sql`CREATE INDEX \`_campus_v_version_look_photos_parent_id_idx\` ON \`_campus_v_version_look_photos\` (\`_parent_id\`);`)
  await db.run(sql`CREATE INDEX \`_campus_v_version_look_photos_photo_idx\` ON \`_campus_v_version_look_photos\` (\`photo_id\`);`)
  await db.run(sql`CREATE TABLE \`_campus_v_version_spaces_items\` (
  	\`_order\` integer NOT NULL,
  	\`_parent_id\` integer NOT NULL,
  	\`id\` integer PRIMARY KEY NOT NULL,
  	\`title\` text,
  	\`text\` text,
  	\`_uuid\` text,
  	FOREIGN KEY (\`_parent_id\`) REFERENCES \`_campus_v\`(\`id\`) ON UPDATE no action ON DELETE cascade
  );
  `)
  await db.run(sql`CREATE INDEX \`_campus_v_version_spaces_items_order_idx\` ON \`_campus_v_version_spaces_items\` (\`_order\`);`)
  await db.run(sql`CREATE INDEX \`_campus_v_version_spaces_items_parent_id_idx\` ON \`_campus_v_version_spaces_items\` (\`_parent_id\`);`)
  await db.run(sql`CREATE TABLE \`_campus_v_version_safety_points\` (
  	\`_order\` integer NOT NULL,
  	\`_parent_id\` integer NOT NULL,
  	\`id\` integer PRIMARY KEY NOT NULL,
  	\`text\` text,
  	\`_uuid\` text,
  	FOREIGN KEY (\`_parent_id\`) REFERENCES \`_campus_v\`(\`id\`) ON UPDATE no action ON DELETE cascade
  );
  `)
  await db.run(sql`CREATE INDEX \`_campus_v_version_safety_points_order_idx\` ON \`_campus_v_version_safety_points\` (\`_order\`);`)
  await db.run(sql`CREATE INDEX \`_campus_v_version_safety_points_parent_id_idx\` ON \`_campus_v_version_safety_points\` (\`_parent_id\`);`)
  await db.run(sql`CREATE TABLE \`_campus_v\` (
  	\`id\` integer PRIMARY KEY NOT NULL,
  	\`version_hero_title\` text,
  	\`version_hero_highlight\` text,
  	\`version_hero_text\` text,
  	\`version_hero_photo_id\` integer,
  	\`version_look_heading\` text,
  	\`version_spaces_heading\` text,
  	\`version_spaces_open_question\` text,
  	\`version_safety_heading\` text,
  	\`version_safety_text\` text,
  	\`version_safety_open_question\` text,
  	\`version_invite_heading\` text,
  	\`version_invite_text\` text,
  	\`version_seo_title\` text,
  	\`version_seo_description\` text,
  	\`version__status\` text DEFAULT 'draft',
  	\`version_updated_at\` text,
  	\`version_created_at\` text,
  	\`created_at\` text DEFAULT (strftime('%Y-%m-%dT%H:%M:%fZ', 'now')) NOT NULL,
  	\`updated_at\` text DEFAULT (strftime('%Y-%m-%dT%H:%M:%fZ', 'now')) NOT NULL,
  	\`latest\` integer,
  	FOREIGN KEY (\`version_hero_photo_id\`) REFERENCES \`media\`(\`id\`) ON UPDATE no action ON DELETE set null
  );
  `)
  await db.run(sql`CREATE INDEX \`_campus_v_version_hero_version_hero_photo_idx\` ON \`_campus_v\` (\`version_hero_photo_id\`);`)
  await db.run(sql`CREATE INDEX \`_campus_v_version_version__status_idx\` ON \`_campus_v\` (\`version__status\`);`)
  await db.run(sql`CREATE INDEX \`_campus_v_created_at_idx\` ON \`_campus_v\` (\`created_at\`);`)
  await db.run(sql`CREATE INDEX \`_campus_v_updated_at_idx\` ON \`_campus_v\` (\`updated_at\`);`)
  await db.run(sql`CREATE INDEX \`_campus_v_latest_idx\` ON \`_campus_v\` (\`latest\`);`)
  await db.run(sql`CREATE TABLE \`admissions_journey_steps\` (
  	\`_order\` integer NOT NULL,
  	\`_parent_id\` integer NOT NULL,
  	\`id\` text PRIMARY KEY NOT NULL,
  	\`title\` text,
  	\`text\` text,
  	FOREIGN KEY (\`_parent_id\`) REFERENCES \`admissions\`(\`id\`) ON UPDATE no action ON DELETE cascade
  );
  `)
  await db.run(sql`CREATE INDEX \`admissions_journey_steps_order_idx\` ON \`admissions_journey_steps\` (\`_order\`);`)
  await db.run(sql`CREATE INDEX \`admissions_journey_steps_parent_id_idx\` ON \`admissions_journey_steps\` (\`_parent_id\`);`)
  await db.run(sql`CREATE TABLE \`admissions_documents_items\` (
  	\`_order\` integer NOT NULL,
  	\`_parent_id\` integer NOT NULL,
  	\`id\` text PRIMARY KEY NOT NULL,
  	\`text\` text,
  	FOREIGN KEY (\`_parent_id\`) REFERENCES \`admissions\`(\`id\`) ON UPDATE no action ON DELETE cascade
  );
  `)
  await db.run(sql`CREATE INDEX \`admissions_documents_items_order_idx\` ON \`admissions_documents_items\` (\`_order\`);`)
  await db.run(sql`CREATE INDEX \`admissions_documents_items_parent_id_idx\` ON \`admissions_documents_items\` (\`_parent_id\`);`)
  await db.run(sql`CREATE TABLE \`admissions_questions_items\` (
  	\`_order\` integer NOT NULL,
  	\`_parent_id\` integer NOT NULL,
  	\`id\` text PRIMARY KEY NOT NULL,
  	\`question\` text,
  	\`answer\` text,
  	FOREIGN KEY (\`_parent_id\`) REFERENCES \`admissions\`(\`id\`) ON UPDATE no action ON DELETE cascade
  );
  `)
  await db.run(sql`CREATE INDEX \`admissions_questions_items_order_idx\` ON \`admissions_questions_items\` (\`_order\`);`)
  await db.run(sql`CREATE INDEX \`admissions_questions_items_parent_id_idx\` ON \`admissions_questions_items\` (\`_parent_id\`);`)
  await db.run(sql`CREATE TABLE \`admissions\` (
  	\`id\` integer PRIMARY KEY NOT NULL,
  	\`hero_title\` text,
  	\`hero_highlight\` text,
  	\`hero_text\` text,
  	\`hero_photo_id\` integer,
  	\`enquire_heading\` text,
  	\`enquire_text\` text,
  	\`journey_heading\` text,
  	\`documents_heading\` text,
  	\`documents_text\` text,
  	\`questions_heading\` text,
  	\`seo_title\` text,
  	\`seo_description\` text,
  	\`_status\` text DEFAULT 'draft',
  	\`updated_at\` text,
  	\`created_at\` text,
  	FOREIGN KEY (\`hero_photo_id\`) REFERENCES \`media\`(\`id\`) ON UPDATE no action ON DELETE set null
  );
  `)
  await db.run(sql`CREATE INDEX \`admissions_hero_hero_photo_idx\` ON \`admissions\` (\`hero_photo_id\`);`)
  await db.run(sql`CREATE INDEX \`admissions__status_idx\` ON \`admissions\` (\`_status\`);`)
  await db.run(sql`CREATE TABLE \`_admissions_v_version_journey_steps\` (
  	\`_order\` integer NOT NULL,
  	\`_parent_id\` integer NOT NULL,
  	\`id\` integer PRIMARY KEY NOT NULL,
  	\`title\` text,
  	\`text\` text,
  	\`_uuid\` text,
  	FOREIGN KEY (\`_parent_id\`) REFERENCES \`_admissions_v\`(\`id\`) ON UPDATE no action ON DELETE cascade
  );
  `)
  await db.run(sql`CREATE INDEX \`_admissions_v_version_journey_steps_order_idx\` ON \`_admissions_v_version_journey_steps\` (\`_order\`);`)
  await db.run(sql`CREATE INDEX \`_admissions_v_version_journey_steps_parent_id_idx\` ON \`_admissions_v_version_journey_steps\` (\`_parent_id\`);`)
  await db.run(sql`CREATE TABLE \`_admissions_v_version_documents_items\` (
  	\`_order\` integer NOT NULL,
  	\`_parent_id\` integer NOT NULL,
  	\`id\` integer PRIMARY KEY NOT NULL,
  	\`text\` text,
  	\`_uuid\` text,
  	FOREIGN KEY (\`_parent_id\`) REFERENCES \`_admissions_v\`(\`id\`) ON UPDATE no action ON DELETE cascade
  );
  `)
  await db.run(sql`CREATE INDEX \`_admissions_v_version_documents_items_order_idx\` ON \`_admissions_v_version_documents_items\` (\`_order\`);`)
  await db.run(sql`CREATE INDEX \`_admissions_v_version_documents_items_parent_id_idx\` ON \`_admissions_v_version_documents_items\` (\`_parent_id\`);`)
  await db.run(sql`CREATE TABLE \`_admissions_v_version_questions_items\` (
  	\`_order\` integer NOT NULL,
  	\`_parent_id\` integer NOT NULL,
  	\`id\` integer PRIMARY KEY NOT NULL,
  	\`question\` text,
  	\`answer\` text,
  	\`_uuid\` text,
  	FOREIGN KEY (\`_parent_id\`) REFERENCES \`_admissions_v\`(\`id\`) ON UPDATE no action ON DELETE cascade
  );
  `)
  await db.run(sql`CREATE INDEX \`_admissions_v_version_questions_items_order_idx\` ON \`_admissions_v_version_questions_items\` (\`_order\`);`)
  await db.run(sql`CREATE INDEX \`_admissions_v_version_questions_items_parent_id_idx\` ON \`_admissions_v_version_questions_items\` (\`_parent_id\`);`)
  await db.run(sql`CREATE TABLE \`_admissions_v\` (
  	\`id\` integer PRIMARY KEY NOT NULL,
  	\`version_hero_title\` text,
  	\`version_hero_highlight\` text,
  	\`version_hero_text\` text,
  	\`version_hero_photo_id\` integer,
  	\`version_enquire_heading\` text,
  	\`version_enquire_text\` text,
  	\`version_journey_heading\` text,
  	\`version_documents_heading\` text,
  	\`version_documents_text\` text,
  	\`version_questions_heading\` text,
  	\`version_seo_title\` text,
  	\`version_seo_description\` text,
  	\`version__status\` text DEFAULT 'draft',
  	\`version_updated_at\` text,
  	\`version_created_at\` text,
  	\`created_at\` text DEFAULT (strftime('%Y-%m-%dT%H:%M:%fZ', 'now')) NOT NULL,
  	\`updated_at\` text DEFAULT (strftime('%Y-%m-%dT%H:%M:%fZ', 'now')) NOT NULL,
  	\`latest\` integer,
  	FOREIGN KEY (\`version_hero_photo_id\`) REFERENCES \`media\`(\`id\`) ON UPDATE no action ON DELETE set null
  );
  `)
  await db.run(sql`CREATE INDEX \`_admissions_v_version_hero_version_hero_photo_idx\` ON \`_admissions_v\` (\`version_hero_photo_id\`);`)
  await db.run(sql`CREATE INDEX \`_admissions_v_version_version__status_idx\` ON \`_admissions_v\` (\`version__status\`);`)
  await db.run(sql`CREATE INDEX \`_admissions_v_created_at_idx\` ON \`_admissions_v\` (\`created_at\`);`)
  await db.run(sql`CREATE INDEX \`_admissions_v_updated_at_idx\` ON \`_admissions_v\` (\`updated_at\`);`)
  await db.run(sql`CREATE INDEX \`_admissions_v_latest_idx\` ON \`_admissions_v\` (\`latest\`);`)
  await db.run(sql`CREATE TABLE \`contact_page\` (
  	\`id\` integer PRIMARY KEY NOT NULL,
  	\`hero_title\` text,
  	\`hero_highlight\` text,
  	\`hero_text\` text,
  	\`hero_photo_id\` integer,
  	\`find_heading\` text,
  	\`invite_heading\` text,
  	\`invite_text\` text,
  	\`seo_title\` text,
  	\`seo_description\` text,
  	\`_status\` text DEFAULT 'draft',
  	\`updated_at\` text,
  	\`created_at\` text,
  	FOREIGN KEY (\`hero_photo_id\`) REFERENCES \`media\`(\`id\`) ON UPDATE no action ON DELETE set null
  );
  `)
  await db.run(sql`CREATE INDEX \`contact_page_hero_hero_photo_idx\` ON \`contact_page\` (\`hero_photo_id\`);`)
  await db.run(sql`CREATE INDEX \`contact_page__status_idx\` ON \`contact_page\` (\`_status\`);`)
  await db.run(sql`CREATE TABLE \`_contact_page_v\` (
  	\`id\` integer PRIMARY KEY NOT NULL,
  	\`version_hero_title\` text,
  	\`version_hero_highlight\` text,
  	\`version_hero_text\` text,
  	\`version_hero_photo_id\` integer,
  	\`version_find_heading\` text,
  	\`version_invite_heading\` text,
  	\`version_invite_text\` text,
  	\`version_seo_title\` text,
  	\`version_seo_description\` text,
  	\`version__status\` text DEFAULT 'draft',
  	\`version_updated_at\` text,
  	\`version_created_at\` text,
  	\`created_at\` text DEFAULT (strftime('%Y-%m-%dT%H:%M:%fZ', 'now')) NOT NULL,
  	\`updated_at\` text DEFAULT (strftime('%Y-%m-%dT%H:%M:%fZ', 'now')) NOT NULL,
  	\`latest\` integer,
  	FOREIGN KEY (\`version_hero_photo_id\`) REFERENCES \`media\`(\`id\`) ON UPDATE no action ON DELETE set null
  );
  `)
  await db.run(sql`CREATE INDEX \`_contact_page_v_version_hero_version_hero_photo_idx\` ON \`_contact_page_v\` (\`version_hero_photo_id\`);`)
  await db.run(sql`CREATE INDEX \`_contact_page_v_version_version__status_idx\` ON \`_contact_page_v\` (\`version__status\`);`)
  await db.run(sql`CREATE INDEX \`_contact_page_v_created_at_idx\` ON \`_contact_page_v\` (\`created_at\`);`)
  await db.run(sql`CREATE INDEX \`_contact_page_v_updated_at_idx\` ON \`_contact_page_v\` (\`updated_at\`);`)
  await db.run(sql`CREATE INDEX \`_contact_page_v_latest_idx\` ON \`_contact_page_v\` (\`latest\`);`)
  await db.run(sql`CREATE TABLE \`contact\` (
  	\`id\` integer PRIMARY KEY NOT NULL,
  	\`phone\` text,
  	\`whatsapp\` text,
  	\`email\` text,
  	\`street\` text,
  	\`area\` text,
  	\`map\` text,
  	\`opens\` text,
  	\`daycare_closes\` text,
  	\`daycare_days\` text,
  	\`_status\` text DEFAULT 'draft',
  	\`updated_at\` text,
  	\`created_at\` text
  );
  `)
  await db.run(sql`CREATE INDEX \`contact__status_idx\` ON \`contact\` (\`_status\`);`)
  await db.run(sql`CREATE TABLE \`_contact_v\` (
  	\`id\` integer PRIMARY KEY NOT NULL,
  	\`version_phone\` text,
  	\`version_whatsapp\` text,
  	\`version_email\` text,
  	\`version_street\` text,
  	\`version_area\` text,
  	\`version_map\` text,
  	\`version_opens\` text,
  	\`version_daycare_closes\` text,
  	\`version_daycare_days\` text,
  	\`version__status\` text DEFAULT 'draft',
  	\`version_updated_at\` text,
  	\`version_created_at\` text,
  	\`created_at\` text DEFAULT (strftime('%Y-%m-%dT%H:%M:%fZ', 'now')) NOT NULL,
  	\`updated_at\` text DEFAULT (strftime('%Y-%m-%dT%H:%M:%fZ', 'now')) NOT NULL,
  	\`latest\` integer
  );
  `)
  await db.run(sql`CREATE INDEX \`_contact_v_version_version__status_idx\` ON \`_contact_v\` (\`version__status\`);`)
  await db.run(sql`CREATE INDEX \`_contact_v_created_at_idx\` ON \`_contact_v\` (\`created_at\`);`)
  await db.run(sql`CREATE INDEX \`_contact_v_updated_at_idx\` ON \`_contact_v\` (\`updated_at\`);`)
  await db.run(sql`CREATE INDEX \`_contact_v_latest_idx\` ON \`_contact_v\` (\`latest\`);`)
}

export async function down({ db, payload, req }: MigrateDownArgs): Promise<void> {
  await db.run(sql`DROP TABLE \`media\`;`)
  await db.run(sql`DROP TABLE \`_media_v\`;`)
  await db.run(sql`DROP TABLE \`classes_focus\`;`)
  await db.run(sql`DROP TABLE \`classes_objectives\`;`)
  await db.run(sql`DROP TABLE \`classes_activities\`;`)
  await db.run(sql`DROP TABLE \`classes_milestones\`;`)
  await db.run(sql`DROP TABLE \`classes_day\`;`)
  await db.run(sql`DROP TABLE \`classes\`;`)
  await db.run(sql`DROP TABLE \`_classes_v_version_focus\`;`)
  await db.run(sql`DROP TABLE \`_classes_v_version_objectives\`;`)
  await db.run(sql`DROP TABLE \`_classes_v_version_activities\`;`)
  await db.run(sql`DROP TABLE \`_classes_v_version_milestones\`;`)
  await db.run(sql`DROP TABLE \`_classes_v_version_day\`;`)
  await db.run(sql`DROP TABLE \`_classes_v\`;`)
  await db.run(sql`DROP TABLE \`testimonials\`;`)
  await db.run(sql`DROP TABLE \`_testimonials_v\`;`)
  await db.run(sql`DROP TABLE \`announcements\`;`)
  await db.run(sql`DROP TABLE \`_announcements_v\`;`)
  await db.run(sql`DROP TABLE \`gallery_photos\`;`)
  await db.run(sql`DROP TABLE \`gallery\`;`)
  await db.run(sql`DROP TABLE \`_gallery_v_version_photos\`;`)
  await db.run(sql`DROP TABLE \`_gallery_v\`;`)
  await db.run(sql`DROP TABLE \`events\`;`)
  await db.run(sql`DROP TABLE \`_events_v\`;`)
  await db.run(sql`DROP TABLE \`articles_sections\`;`)
  await db.run(sql`DROP TABLE \`articles\`;`)
  await db.run(sql`DROP TABLE \`_articles_v_version_sections\`;`)
  await db.run(sql`DROP TABLE \`_articles_v\`;`)
  await db.run(sql`DROP TABLE \`users_sessions\`;`)
  await db.run(sql`DROP TABLE \`users\`;`)
  await db.run(sql`DROP TABLE \`payload_kv\`;`)
  await db.run(sql`DROP TABLE \`payload_locked_documents\`;`)
  await db.run(sql`DROP TABLE \`payload_locked_documents_rels\`;`)
  await db.run(sql`DROP TABLE \`payload_preferences\`;`)
  await db.run(sql`DROP TABLE \`payload_preferences_rels\`;`)
  await db.run(sql`DROP TABLE \`payload_migrations\`;`)
  await db.run(sql`DROP TABLE \`home_facts\`;`)
  await db.run(sql`DROP TABLE \`home_daycare_points\`;`)
  await db.run(sql`DROP TABLE \`home_morning_items\`;`)
  await db.run(sql`DROP TABLE \`home_spaces_photos\`;`)
  await db.run(sql`DROP TABLE \`home_visit_steps\`;`)
  await db.run(sql`DROP TABLE \`home\`;`)
  await db.run(sql`DROP TABLE \`_home_v_version_facts\`;`)
  await db.run(sql`DROP TABLE \`_home_v_version_daycare_points\`;`)
  await db.run(sql`DROP TABLE \`_home_v_version_morning_items\`;`)
  await db.run(sql`DROP TABLE \`_home_v_version_spaces_photos\`;`)
  await db.run(sql`DROP TABLE \`_home_v_version_visit_steps\`;`)
  await db.run(sql`DROP TABLE \`_home_v\`;`)
  await db.run(sql`DROP TABLE \`about_values_items\`;`)
  await db.run(sql`DROP TABLE \`about\`;`)
  await db.run(sql`DROP TABLE \`_about_v_version_values_items\`;`)
  await db.run(sql`DROP TABLE \`_about_v\`;`)
  await db.run(sql`DROP TABLE \`curriculum_smart_items\`;`)
  await db.run(sql`DROP TABLE \`curriculum_feelings_points\`;`)
  await db.run(sql`DROP TABLE \`curriculum_growth_items\`;`)
  await db.run(sql`DROP TABLE \`curriculum_teaching_items\`;`)
  await db.run(sql`DROP TABLE \`curriculum\`;`)
  await db.run(sql`DROP TABLE \`_curriculum_v_version_smart_items\`;`)
  await db.run(sql`DROP TABLE \`_curriculum_v_version_feelings_points\`;`)
  await db.run(sql`DROP TABLE \`_curriculum_v_version_growth_items\`;`)
  await db.run(sql`DROP TABLE \`_curriculum_v_version_teaching_items\`;`)
  await db.run(sql`DROP TABLE \`_curriculum_v\`;`)
  await db.run(sql`DROP TABLE \`programs_page_enrichment_items\`;`)
  await db.run(sql`DROP TABLE \`programs_page\`;`)
  await db.run(sql`DROP TABLE \`_programs_page_v_version_enrichment_items\`;`)
  await db.run(sql`DROP TABLE \`_programs_page_v\`;`)
  await db.run(sql`DROP TABLE \`daycare_day_items\`;`)
  await db.run(sql`DROP TABLE \`daycare_safety_points\`;`)
  await db.run(sql`DROP TABLE \`daycare_details_items\`;`)
  await db.run(sql`DROP TABLE \`daycare\`;`)
  await db.run(sql`DROP TABLE \`_daycare_v_version_day_items\`;`)
  await db.run(sql`DROP TABLE \`_daycare_v_version_safety_points\`;`)
  await db.run(sql`DROP TABLE \`_daycare_v_version_details_items\`;`)
  await db.run(sql`DROP TABLE \`_daycare_v\`;`)
  await db.run(sql`DROP TABLE \`campus_look_photos\`;`)
  await db.run(sql`DROP TABLE \`campus_spaces_items\`;`)
  await db.run(sql`DROP TABLE \`campus_safety_points\`;`)
  await db.run(sql`DROP TABLE \`campus\`;`)
  await db.run(sql`DROP TABLE \`_campus_v_version_look_photos\`;`)
  await db.run(sql`DROP TABLE \`_campus_v_version_spaces_items\`;`)
  await db.run(sql`DROP TABLE \`_campus_v_version_safety_points\`;`)
  await db.run(sql`DROP TABLE \`_campus_v\`;`)
  await db.run(sql`DROP TABLE \`admissions_journey_steps\`;`)
  await db.run(sql`DROP TABLE \`admissions_documents_items\`;`)
  await db.run(sql`DROP TABLE \`admissions_questions_items\`;`)
  await db.run(sql`DROP TABLE \`admissions\`;`)
  await db.run(sql`DROP TABLE \`_admissions_v_version_journey_steps\`;`)
  await db.run(sql`DROP TABLE \`_admissions_v_version_documents_items\`;`)
  await db.run(sql`DROP TABLE \`_admissions_v_version_questions_items\`;`)
  await db.run(sql`DROP TABLE \`_admissions_v\`;`)
  await db.run(sql`DROP TABLE \`contact_page\`;`)
  await db.run(sql`DROP TABLE \`_contact_page_v\`;`)
  await db.run(sql`DROP TABLE \`contact\`;`)
  await db.run(sql`DROP TABLE \`_contact_v\`;`)
}
