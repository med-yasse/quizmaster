import { ApplicationConfig, inject, provideAppInitializer, provideZoneChangeDetection } from '@angular/core';
import { provideRouter } from '@angular/router';
import { provideHttpClient } from '@angular/common/http';
import { routes } from './app.routes';
import { I18nService } from './core/services/i18n.service';
//import { QuizService } from './core/services/quiz.service';

export const appConfig: ApplicationConfig = {
  providers: [
    provideZoneChangeDetection({ eventCoalescing: true }),
    provideRouter(routes),
    provideHttpClient(),
    provideAppInitializer(() => {
      const i18n = inject(I18nService);
      //const quizService = inject(QuizService);
      return Promise.all([i18n.initialiser()/*, quizService.charger()*/]);
    })
  ]
};