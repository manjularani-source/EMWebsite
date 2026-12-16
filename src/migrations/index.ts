import * as migration_20261216_044925_initial from './20261216_044925_initial';

export const migrations = [
  {
    up: migration_20261216_044925_initial.up,
    down: migration_20261216_044925_initial.down,
    name: '20261216_044925_initial'
  },
];
