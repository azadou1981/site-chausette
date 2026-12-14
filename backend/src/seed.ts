import fs from 'node:fs';
import path from 'node:path';
import { fileURLToPath } from 'node:url';
import bcrypt from 'bcryptjs';
import type { Env } from './config/env.js';
import { findUserByEmail, insertUser, type Db } from './db.js';

const IMAGES = path.join(path.dirname(fileURLToPath(import.meta.url)), '..', 'seed-images');

// PROVISIONAL price and stock, the same for every pair: set the real ones here or in the admin area.
const PRICE_CENTS = 1290;
const STOCK = 10;

// image, title, description. The shop's filters search these words (animaux, têtes de mort, gourmandises, fleurs et cœurs, passions).
// Newest first in the shop, so the last lines are the ones shown on the home page.
const CATALOGUE = [
  ['teckels', 'Teckels', 'Des teckels de toutes les couleurs sur fond noir. Collection animaux, en coton.'],
  ['renards', 'Renards', 'Des renards sur fond bleu canard. Collection animaux, en coton.'],
  ['catrina', 'Catrina', 'Une Catrina couronnée de fleurs qui vous salue. Collection têtes de mort, en coton.'],
  ['fleurs-noir', 'Jolies fleurs, fond noir', 'De grosses fleurs multicolores sur fond noir. Collection fleurs et cœurs, en coton.'],
  ['aperol', 'Aperol', 'Des verres de spritz et des oranges sur fond rouge. Collection gourmandises, en coton.'],
  ['cerfs', 'Cerfs', 'Des cerfs sur fond bordeaux. Collection animaux, en coton. Taille 41-46.'],
  ['coeurs', 'Cœurs', 'Des cœurs colorés sur fond noir. Collection fleurs et cœurs, en coton. Taille 36-41.'],
  ['velo-blanc', 'Vélos verts', 'Des vélos verts sur fond blanc. Collection passions, en coton. Taille 36-41.'],
  ['chaton-marine', 'Chaton', 'Un chaton tigré sur fond bleu marine. Collection animaux, en coton. Taille 36-41.'],
  ['halloween', 'Halloween', 'Des crânes et des fleurs sur fond noir. Collection têtes de mort, en coton. Taille 36-41.'],
  ['bergers', 'Bergers allemands', 'Des bergers allemands sur fond crème. Collection animaux, en coton. Taille 36-41.'],
  ['outils', 'Boîte à outils', 'Pince, scie, niveau et cutter sur fond bleu marine. Collection passions, en coton. Taille 41-46.'],
  ['fleurs-blanc', 'Jolies fleurs, fond clair', 'Un semis de fleurs rouges, roses et bleues. Collection fleurs et cœurs, en coton.'],
  ['poules', 'Poules', 'Des poules et leurs poussins sur fond bleu. Collection animaux, en coton. Taille 36-41.'],
  ['junk-food', 'Junk food', 'Pizzas, burgers, frites et hot-dogs. Collection gourmandises, en coton.'],
  ['dia-de-los-muertos', 'Día de los Muertos', 'Crânes fleuris, bougies et roses rouges. Collection têtes de mort, en coton. Taille 36-41.'],
  ['chats-vert', 'Chats, fond vert', 'Des chats et des feuilles de monstera. Collection animaux, en coton. Taille 36-41.'],
  ['beagles', 'Beagles', 'Des beagles qui courent sur fond bleu. Collection animaux, en coton. Taille 36-41.'],
  ['velo-rose', 'Vélos et cœurs', 'Des vélos et une pluie de cœurs sur fond rose. Collection passions, en coton. Taille 36-41.'],
  ['calavera', 'Tête de mort', 'Un grand crâne fleuri sur fond bleu. Collection têtes de mort, en coton. Taille 36-41.'],
  ['chats-noir', 'Chats, fond noir', 'Des chats jaunes et bleus sur fond noir. Collection animaux, en coton. Taille 36-41.'],
  ['bonbons', 'Bonbons', 'Des oursons gélifiés de toutes les couleurs. Collection gourmandises, en coton. Taille 36-41.'],
  ['lion', 'Lion', 'Un lion à lunettes de soleil, et des rayures au dos. Collection animaux. 85 % coton, 10 % polyamide, 5 % élastane. Taille 41-46.'],
] as const;

// Idempotent: the admin is created if missing, catalogue socks are matched by title.
export function seed(env: Env, db: Db) {
  if (!findUserByEmail(db, env.ADMIN_EMAIL.toLowerCase())) {
    insertUser(db, { name: 'Admin', email: env.ADMIN_EMAIL.toLowerCase(), passwordHash: bcrypt.hashSync(env.ADMIN_PASSWORD, env.BCRYPT_ROUNDS), role: 'admin' });
  }
  fs.mkdirSync(env.UPLOAD_DIR, { recursive: true });
  for (const [key, title, description] of CATALOGUE) {
    if (db.prepare('SELECT 1 FROM socks WHERE title = ?').get(title)) continue;
    const image = `seed-${key}.webp`;
    fs.copyFileSync(path.join(IMAGES, `${key}.webp`), path.join(env.UPLOAD_DIR, image));
    db.prepare('INSERT INTO socks (title, description, price_cents, image, stock) VALUES (?, ?, ?, ?, ?)').run(title, description, PRICE_CENTS, image, STOCK);
  }
}

if (process.argv[1] === fileURLToPath(import.meta.url)) {
  const { loadEnv } = await import('./config/env.js');
  const { openDb } = await import('./db.js');
  const env = loadEnv();
  const db = openDb(env.DB_PATH);
  // --if-new (used by deliverable/start.sh): fill a brand-new database only, never bring back deleted socks.
  const isNew = !db.prepare('SELECT 1 FROM users UNION ALL SELECT 1 FROM socks LIMIT 1').get();
  if (isNew || !process.argv.includes('--if-new')) {
    seed(env, db);
    console.log('Seed done');
  }
}
