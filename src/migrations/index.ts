import * as migration_20261216_044925_initial from './20261216_044925_initial';
import * as migration_20261216_162708_blog_and_instagram from './20261216_162708_blog_and_instagram';
import * as migration_20261216_171646_review_stars_and_photo from './20261216_171646_review_stars_and_photo';
import * as migration_20261216_174125_team_events_awards from './20261216_174125_team_events_awards';

export const migrations = [
  {
    up: migration_20261216_044925_initial.up,
    down: migration_20261216_044925_initial.down,
    name: '20261216_044925_initial',
  },
  {
    up: migration_20261216_162708_blog_and_instagram.up,
    down: migration_20261216_162708_blog_and_instagram.down,
    name: '20261216_162708_blog_and_instagram',
  },
  {
    up: migration_20261216_171646_review_stars_and_photo.up,
    down: migration_20261216_171646_review_stars_and_photo.down,
    name: '20261216_171646_review_stars_and_photo',
  },
  {
    up: migration_20261216_174125_team_events_awards.up,
    down: migration_20261216_174125_team_events_awards.down,
    name: '20261216_174125_team_events_awards'
  },
];
