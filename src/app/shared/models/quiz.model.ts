export type Difficulte = 'facile' | 'moyen' | 'difficile';

export interface Question {
  id: number;
  enonce: string;
  choix: string[];
  indexBonneReponse: number;
}

export interface Quiz {
  id: string;
  titre: string;
  categorie: string;
  difficulte: Difficulte;
  secondesParQuestion: number;
  questions: Question[];
}

export interface Reponse {
  questionId: number;
  indexChoisi: number | null;
  correcte: boolean;
}

export interface Resultat {
  quizId: string;
  quizTitre: string;
  pseudo: string;
  score: number;
  total: number;
  tauxReussite: number;
  date: string;
  reponses: Reponse[];
}

export interface EntreeClassement {
  quizId: string;
  pseudo: string;
  score: number;
  total: number;
  date: string;
}
