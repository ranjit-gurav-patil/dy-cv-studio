import { Router } from 'express';
import {
  aiAnalyzeResume,
  aiImproveExperience,
  aiImproveSummary,
  aiJobMatch,
  aiSuggestSkills,
  listJobMatches,
} from '../controllers/ai.controller';
import { requireAuth } from '../middleware/auth';

const router = Router();
router.use(requireAuth);
router.post('/improve-summary', aiImproveSummary);
router.post('/improve-experience', aiImproveExperience);
router.post('/suggest-skills', aiSuggestSkills);
router.post('/analyze-resume', aiAnalyzeResume);
router.post('/job-match', aiJobMatch);
router.get('/job-matches', listJobMatches);

export default router;
