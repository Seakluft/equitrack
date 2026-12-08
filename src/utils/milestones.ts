/** Numbers of lessons attended (all seasons) that trigger a celebration. */
export const MILESTONES = [1, 5, 10, 25, 50, 75, 100, 150, 200, 250, 300, 400, 500, 750, 1000];

export const highestMilestone = (count: number) => [...MILESTONES].reverse().find((m) => count >= m) ?? 0;

export const milestoneText = (n: number): { title: string; text: string } => {
  if (n === 1) return { title: 'Première séance !', text: 'Le début d’une belle saison à cheval. Bienvenue en selle.' };
  if (n === 5) return { title: '5 séances', text: 'Vous trouvez votre rythme. Continuez comme ça !' };
  if (n === 10) return { title: '10 séances', text: 'Une vraie habitude s’installe. Votre cheval vous remercie.' };
  if (n < 100) return { title: `${n} séances`, text: 'Quelle régularité ! Chaque séance vous fait progresser.' };
  return { title: `${n} séances`, text: 'Un palier exceptionnel. Vous êtes un·e cavalier·e assidu·e !' };
};
