import { Response } from 'express';
import { AuthRequest } from '../middleware/auth';
import { generateCertificatePNG } from '../services/certificate';
import User from '../models/User';

const WORLD_NAMES: Record<string, { name: string; emoji: string }> = {
  school:   { name: 'School World',   emoji: '🏫' },
  internet: { name: 'Internet World', emoji: '🌐' },
  home:     { name: 'Home World',     emoji: '🏠' },
  court:    { name: 'Court World',    emoji: '⚖️' },
};

export async function getCertificateHandler(req: AuthRequest, res: Response): Promise<void> {
  try {
    const { achievementType, achievementId } = req.params;
    const type = String(achievementType);
    const id   = String(achievementId);
    const user = await User.findById(req.userId).select('username level completedModules');
    if (!user) { res.status(404).json({ message: 'User not found' }); return; }

    let achievementName = '';
    let achievementEmoji = '🏆';
    let subtitle = '';

    if (type === 'world') {
      const world = WORLD_NAMES[id];
      if (!world) { res.status(400).json({ message: 'Unknown world' }); return; }

      const hasProgress = user.completedModules.some((m) => m.startsWith(id));
      void hasProgress;

      achievementName = `Completed ${world.name}`;
      achievementEmoji = world.emoji;
      subtitle = 'Legal Explorer · LexKids';
    } else if (type === 'level') {
      const targetLevel = parseInt(id, 10);
      if (isNaN(targetLevel)) { res.status(400).json({ message: 'Invalid level' }); return; }

      if (user.level < targetLevel) {
        res.status(403).json({ message: 'Level not yet reached' });
        return;
      }

      achievementName = `Reached Level ${targetLevel}`;
      achievementEmoji = targetLevel >= 10 ? '🦅' : targetLevel >= 5 ? '⭐' : '🎯';
      subtitle = 'Rising Legal Star · LexKids';
    } else {
      res.status(400).json({ message: 'Invalid achievement type' });
      return;
    }

    const date = new Date().toLocaleDateString('en-GB', { day: 'numeric', month: 'long', year: 'numeric' });

    const png = await generateCertificatePNG({
      username: user.username,
      achievementName,
      achievementEmoji,
      date,
      subtitle,
    });

    res.setHeader('Content-Type', 'image/png');
    res.setHeader('Content-Disposition', `attachment; filename="lexkids-certificate.png"`);
    res.setHeader('Content-Length', png.length);
    res.send(png);
  } catch (err) {
    console.error('Certificate error:', err);
    res.status(500).json({ message: 'Failed to generate certificate' });
  }
}
