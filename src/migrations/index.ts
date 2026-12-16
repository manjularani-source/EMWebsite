import * as migration_20261216_044925_initial from './20261216_044925_initial';
import * as migration_20261216_162708_blog_and_instagram from './20261216_162708_blog_and_instagram';

export const migrations = [
  {
    up: migration_20261216_044925_initial.up,
    down: migration_20261216_044925_initial.down,
    name: '20261216_044925_initial',
  },
  {
    up: migration_20261216_162708_blog_and_instagram.up,
    down: migration_20261216_162708_blog_and_instagram.down,
    name: '20261216_162708_blog_and_instagram'
  },
];
