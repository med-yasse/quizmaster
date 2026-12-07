import { computed, inject, Injectable, signal } from '@angular/core';
import { HttpClient } from '@angular/common/http';
import { firstValueFrom } from 'rxjs';
import { EntreeClassement, Quiz, Resultat } from '../../shared/models/quiz.model';

const CLE_QUIZ = 'qm_quiz_utilisateur';
const CLE_HISTORIQUE = 'qm_historique';
const CLE_CLASSEMENT = 'qm_classement';
const CLE_DERNIER = 'qm_dernier_resultat';
const TAILLE_HISTORIQUE = 10;
const TAILLE_CLASSEMENT = 5;

@Injectable({ providedIn: 'root' })
export class QuizService {
  private readonly http = inject(HttpClient);

  private readonly quizInitiaux = signal<Quiz[]>([]);
  private readonly quizUtilisateur = signal<Quiz[]>(this.lire<Quiz[]>(CLE_QUIZ, []));
  private readonly classement = signal<EntreeClassement[]>(this.lire<EntreeClassement[]>(CLE_CLASSEMENT, []));

  readonly historique = signal<Resultat[]>(this.lire<Resultat[]>(CLE_HISTORIQUE, []));
  readonly dernierResultat = signal<Resultat | null>(this.lire<Resultat | null>(CLE_DERNIER, null));

  readonly quizList = computed<Quiz[]>(() => [...this.quizInitiaux(), ...this.quizUtilisateur()]);
  readonly categories = computed<string[]>(() =>
    [...new Set(this.quizList().map((q) => q.categorie))].sort((a, b) => a.localeCompare(b))
  );

  charger(): Promise<void> {
    return firstValueFrom(this.http.get<Quiz[]>('assets/quiz.json'))
      .then((donnees) => this.quizInitiaux.set(donnees))
      .catch(() => this.quizInitiaux.set([]));
  }

  obtenir(id: string): Quiz | undefined {
    return this.quizList().find((q) => q.id === id);
  }

  ajouterQuiz(donnees: Omit<Quiz, 'id'>): Quiz {
    const quiz: Quiz = { ...donnees, id: `u-${Date.now()}` };
    const liste = [...this.quizUtilisateur(), quiz];
    this.quizUtilisateur.set(liste);
    this.ecrire(CLE_QUIZ, liste);
    return quiz;
  }

  enregistrerResultat(resultat: Resultat): void {
    const historique = [resultat, ...this.historique()].slice(0, TAILLE_HISTORIQUE);
    this.historique.set(historique);
    this.ecrire(CLE_HISTORIQUE, historique);

    this.dernierResultat.set(resultat);
    this.ecrire(CLE_DERNIER, resultat);

    const entree: EntreeClassement = {
      quizId: resultat.quizId,
      pseudo: resultat.pseudo,
      score: resultat.score,
      total: resultat.total,
      date: resultat.date
    };
    const autres = this.classement().filter((e) => e.quizId !== resultat.quizId);
    const meilleurs = this.trier([
      ...this.classement().filter((e) => e.quizId === resultat.quizId),
      entree
    ]).slice(0, TAILLE_CLASSEMENT);
    const classement = [...autres, ...meilleurs];
    this.classement.set(classement);
    this.ecrire(CLE_CLASSEMENT, classement);
  }

  classementPour(quizId: string): EntreeClassement[] {
    return this.trier(this.classement().filter((e) => e.quizId === quizId)).slice(0, TAILLE_CLASSEMENT);
  }

  effacerHistorique(): void {
    this.historique.set([]);
    this.ecrire(CLE_HISTORIQUE, []);
  }

  private trier(entrees: EntreeClassement[]): EntreeClassement[] {
    return [...entrees].sort((a, b) => b.score - a.score || a.date.localeCompare(b.date));
  }

  private lire<T>(cle: string, defaut: T): T {
    try {
      const brut = localStorage.getItem(cle);
      return brut ? (JSON.parse(brut) as T) : defaut;
    } catch {
      return defaut;
    }
  }

  private ecrire(cle: string, valeur: unknown): void {
    try {
      localStorage.setItem(cle, JSON.stringify(valeur));
    } catch {
      return;
    }
  }
}
