import assert from 'node:assert/strict';
import test from 'node:test';
import { findColorName, svgUnitsToCm, cmToSvgUnits } from '../data/palette';
import {
  buildSpecificationRows,
  createArtworkItem,
  createInitialState,
  customizerReducer,
  formatArtworkSummary,
} from './customizerLogic';

test('SET_PART_COLOR updates front, back, and sleeves together when syncBody is true', () => {
  const initial = createInitialState('03/12/2026');
  const updated = customizerReducer(initial, {
    type: 'SET_PART_COLOR',
    partId: 'CORPO_FRENTE',
    hex: '#1B2A4A',
  });

  assert.equal(updated.partColors.CORPO_FRENTE, '#1B2A4A');
  assert.equal(updated.partColors.CORPO_COSTAS, '#1B2A4A');
  assert.equal(updated.partColors.MANGAS, '#1B2A4A');
  assert.equal(updated.history.length, 1);

  const updatedFromSleeves = customizerReducer(updated, {
    type: 'SET_PART_COLOR',
    partId: 'MANGAS',
    hex: '#0E6B38',
  });
  assert.equal(updatedFromSleeves.partColors.CORPO_FRENTE, '#0E6B38');
  assert.equal(updatedFromSleeves.partColors.CORPO_COSTAS, '#0E6B38');
  assert.equal(updatedFromSleeves.partColors.MANGAS, '#0E6B38');
});

test('SET_PART_COLOR updates only the chosen part when syncBody is false and re-syncs all three when enabled', () => {
  let state = createInitialState('03/12/2026');
  state = customizerReducer(state, { type: 'TOGGLE_SYNC_BODY', sync: false });
  state = customizerReducer(state, {
    type: 'SET_PART_COLOR',
    partId: 'CORPO_COSTAS',
    hex: '#D9141E',
  });
  state = customizerReducer(state, {
    type: 'SET_PART_COLOR',
    partId: 'MANGAS',
    hex: '#1B2A4A',
  });

  assert.equal(state.partColors.CORPO_FRENTE, '#FFFFFF');
  assert.equal(state.partColors.CORPO_COSTAS, '#D9141E');
  assert.equal(state.partColors.MANGAS, '#1B2A4A');

  state = customizerReducer(state, { type: 'TOGGLE_SYNC_BODY', sync: true });
  assert.equal(state.partColors.CORPO_FRENTE, '#FFFFFF');
  assert.equal(state.partColors.CORPO_COSTAS, '#FFFFFF');
  assert.equal(state.partColors.MANGAS, '#FFFFFF');
});

test('findColorName resolves named textile colors and custom hexes accurately', () => {
  assert.equal(findColorName('#1b2a4a'), 'Azul Marinho');
  assert.equal(findColorName('#d9141e'), 'Vermelho');
  assert.equal(findColorName('#123456'), 'Personalizada (#123456)');
});

test('buildSpecificationRows collapses synced front, back, and sleeves into a single row and splits when unsynced', () => {
  const syncedState = createInitialState('03/12/2026');
  const syncedRows = buildSpecificationRows(syncedState);
  assert.equal(syncedRows[0].partLabel, 'Frente, Costas e Mangas');
  assert.equal(syncedRows[0].colorName, 'Branco');

  const unsynced = customizerReducer(
    customizerReducer(syncedState, { type: 'TOGGLE_SYNC_BODY', sync: false }),
    { type: 'SET_PART_COLOR', partId: 'CORPO_COSTAS', hex: '#1E1E20' }
  );
  const splitRows = buildSpecificationRows(unsynced);
  assert.equal(splitRows[0].partLabel, 'Corpo (Frente)');
  assert.equal(splitRows[1].partLabel, 'Corpo (Costas)');
  assert.equal(splitRows[1].colorName, 'Preto');
  assert.equal(splitRows[2].partLabel, 'Mangas');
});

test('Artwork creation, cm scaling, zone movement, and summary formatting', () => {
  const widthUnits = cmToSvgUnits(8.5);
  assert.equal(svgUnitsToCm(widthUnits), 8.5);

  const logo = createArtworkItem({
    id: 'art-1',
    kind: 'text',
    label: 'VISTALOUREIRO',
    text: 'VISTALOUREIRO',
    zone: 'peito_esquerdo',
    aspectRatio: 4,
  });

  let state = createInitialState('03/12/2026');
  state = customizerReducer(state, { type: 'ADD_ARTWORK', artwork: logo });
  assert.equal(state.artworks.length, 1);

  state = customizerReducer(state, {
    type: 'MOVE_ARTWORK_TO_ZONE',
    id: 'art-1',
    zone: 'costas_nuca',
  });
  assert.equal(state.artworks[0].zone, 'costas_nuca');

  const summary = formatArtworkSummary(state.artworks[0]);
  assert.equal(summary.positionLabel, 'Nuca');
  assert.match(summary.dimensionsLabel, /8\.5 × 2\.1 cm/);
  assert.equal(summary.descriptionLabel, 'Texto "VISTALOUREIRO" (Bordado)');

  state = customizerReducer(state, {
    type: 'MOVE_ARTWORK_TO_ZONE',
    id: 'art-1',
    zone: 'manga_esquerda',
  });
  assert.equal(
    formatArtworkSummary(state.artworks[0]).positionLabel,
    'Nome na Manga Esquerda'
  );
});

test('UNDO and RESET preserve safe recoverability', () => {
  let state = createInitialState('03/12/2026');
  state = customizerReducer(state, {
    type: 'SET_PART_COLOR',
    partId: 'GOLA',
    hex: '#0E6B38',
  });
  assert.equal(state.partColors.GOLA, '#0E6B38');

  state = customizerReducer(state, { type: 'UNDO' });
  assert.equal(state.partColors.GOLA, '#1B2A4A');

  state = customizerReducer(state, {
    type: 'SET_PART_COLOR',
    partId: 'MANGAS',
    hex: '#F2B705',
  });
  state = customizerReducer(state, { type: 'RESET' });
  assert.equal(state.partColors.MANGAS, '#FFFFFF');

  // Even reset can be undone!
  state = customizerReducer(state, { type: 'UNDO' });
  assert.equal(state.partColors.MANGAS, '#F2B705');
});

test('Designer name normalization and personalized greeting/credit formatting', async () => {
  const {
    normalizeDesignerName,
    formatWelcomeHeading,
    formatDesignerCredit,
  } = await import('./customizerLogic');

  assert.equal(normalizeDesignerName('  Maria   Silva  '), 'Maria Silva');
  assert.equal(formatWelcomeHeading('  João  '), 'Bem-vindo, João!');
  assert.equal(formatWelcomeHeading('   '), 'Bem-vindo!');
  assert.equal(formatDesignerCredit('  Ana Clara '), 'Designer: Ana Clara');
  assert.equal(formatDesignerCredit(''), 'Designer: Visitante');
});

