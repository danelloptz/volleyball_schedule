import { calculateStandings } from '../services/standingsService.js';

export async function getStandings(req, res, next) {
  try {
    const standings = await calculateStandings();
    res.json(standings);
  } catch (err) {
    next(err);
  }
}