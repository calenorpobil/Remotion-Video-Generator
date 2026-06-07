/**
 * CreateProject Component
 * 
 * Main page for creating new video projects with prompt, images, and script
 */

import React, { useState, useCallback } from 'react';
import { ImageUploader } from './ImageUploader';
import { ProjectStatus } from './ProjectStatus';
import {
  ProjectData,
  FormState,
  FormErrors,
  VALIDATION,
  EXAMPLE_PROMPTS,
  DEFAULT_VALUES,
  GenerateResponse,
} from './types';

const API_BASE_URL = 'http://localhost:3001';

const initialFormState: FormState = {
  prompt: '',
  script: '',
  images: [],
  title: DEFAULT_VALUES.title,
  subtitle: DEFAULT_VALUES.subtitle,
  outroText: DEFAULT_VALUES.outroText,
  isSubmitting: false,
  errors: {},
};

export const CreateProject: React.FC = () => {
  const [formState, setFormState] = useState<FormState>(initialFormState);
  const [projectId, setProjectId] = useState<string | null>(null);
  const [showStatus, setShowStatus] = useState(false);
  const [notification, setNotification] = useState<{
    type: 'success' | 'error';
    message: string;
  } | null>(null);

  const { prompt, script, images, title, subtitle, outroText, isSubmitting, errors } =
    formState;

  // Validate form
  const validateForm = useCallback((): boolean => {
    const newErrors: FormErrors = {};

    // Validate prompt
    if (!prompt.trim()) {
      newErrors.prompt = 'El prompt es requerido';
    } else if (prompt.length < VALIDATION.prompt.minLength) {
      newErrors.prompt = `El prompt debe tener al menos ${VALIDATION.prompt.minLength} caracteres`;
    } else if (prompt.length > VALIDATION.prompt.maxLength) {
      newErrors.prompt = `El prompt no puede exceder ${VALIDATION.prompt.maxLength} caracteres`;
    }

    // Validate script
    if (!script.trim()) {
      newErrors.script = 'El script es requerido';
    } else if (script.length < VALIDATION.script.minLength) {
      newErrors.script = `El script debe tener al menos ${VALIDATION.script.minLength} caracteres`;
    } else if (script.length > VALIDATION.script.maxLength) {
      newErrors.script = `El script no puede exceder ${VALIDATION.script.maxLength} caracteres`;
    }

    // Validate images
    if (images.length < VALIDATION.images.minCount) {
      newErrors.images = `Debes subir al menos ${VALIDATION.images.minCount} imagen(es)`;
    } else if (images.length > VALIDATION.images.maxCount) {
      newErrors.images = `No puedes subir más de ${VALIDATION.images.maxCount} imágenes`;
    }

    setFormState(prev => ({ ...prev, errors: newErrors }));
    return Object.keys(newErrors).length === 0;
  }, [prompt, script, images]);

  // Handle input changes
  const handleInputChange = useCallback(
    (field: keyof Omit<FormState, 'images' | 'isSubmitting' | 'errors'>) =>
      (e: React.ChangeEvent<HTMLInputElement | HTMLTextAreaElement>) => {
        setFormState(prev => ({
          ...prev,
          [field]: e.target.value,
          errors: { ...prev.errors, [field]: undefined },
        }));
      },
    []
  );

  // Handle image changes
  const handleImagesChange = useCallback((newImages: File[]) => {
    setFormState(prev => ({
      ...prev,
      images: newImages,
      errors: { ...prev.errors, images: undefined },
    }));
  }, []);

  // Show notification
  const showNotification = useCallback(
    (type: 'success' | 'error', message: string) => {
      setNotification({ type, message });
      setTimeout(() => setNotification(null), 5000);
    },
    []
  );

  // Submit form
  const handleSubmit = useCallback(
    async (e: React.FormEvent) => {
      e.preventDefault();

      if (!validateForm()) {
        showNotification('error', 'Por favor corrige los errores en el formulario');
        return;
      }

      setFormState(prev => ({ ...prev, isSubmitting: true }));

      try {
        // Create FormData for file upload
        const formData = new FormData();
        formData.append('prompt', prompt);
        formData.append('script', script);
        formData.append('title', title);
        formData.append('subtitle', subtitle);
        formData.append('outroText', outroText);

        images.forEach(image => {
          formData.append('images', image);
        });

        // Submit to API
        const response = await fetch(`${API_BASE_URL}/api/projects/generate`, {
          method: 'POST',
          body: formData,
        });

        if (!response.ok) {
          const errorData = await response.json();
          throw new Error(errorData.error?.message || 'Failed to create project');
        }

        const data: GenerateResponse = await response.json();

        if (data.success) {
          setProjectId(data.projectId);
          setShowStatus(true);
          showNotification('success', 'Proyecto creado exitosamente. Generando video...');
        } else {
          throw new Error(data.error?.message || 'Failed to create project');
        }
      } catch (error) {
        console.error('Error creating project:', error);
        showNotification(
          'error',
          error instanceof Error ? error.message : 'Error al crear el proyecto'
        );
      } finally {
        setFormState(prev => ({ ...prev, isSubmitting: false }));
      }
    },
    [prompt, script, images, title, subtitle, outroText, validateForm, showNotification]
  );

  // Handle completion
  const handleComplete = useCallback(
    (videoUrl: string) => {
      showNotification('success', '¡Video generado exitosamente!');
    },
    [showNotification]
  );

  // Handle error
  const handleError = useCallback(
    (error: string) => {
      showNotification('error', `Error: ${error}`);
    },
    [showNotification]
  );

  // Reset form
  const handleReset = useCallback(() => {
    setFormState(initialFormState);
    setProjectId(null);
    setShowStatus(false);
    setNotification(null);
  }, []);

  // Get random example prompt
  const getRandomExample = () => {
    return EXAMPLE_PROMPTS[Math.floor(Math.random() * EXAMPLE_PROMPTS.length)];
  };

  const fillExample = () => {
    setFormState(prev => ({
      ...prev,
      prompt: getRandomExample(),
      script:
        'Este es un ejemplo de script para demostrar la funcionalidad del creador de videos. El script debe contener al menos 50 caracteres y describir el contenido del video de manera clara y concisa. Cada frase del script se convertirá en un caption que se mostrará junto a una imagen.',
    }));
  };

  return (
    <div className="create-project">
      <div className="create-project__header">
        <h1>Creador de Videos Instagram</h1>
        <p>
          Crea videos verticales (9:16) para Instagram Reels usando IA. Proporciona
          un tema, sube imágenes y escribe un script para generar tu video.
        </p>
      </div>

      {/* Notification */}
      {notification && (
        <div className={`create-project__notification create-project__notification--${notification.type}`}>
          <span>{notification.message}</span>
          <button onClick={() => setNotification(null)} aria-label="Cerrar">
            ×
          </button>
        </div>
      )}

      {!showStatus ? (
        <form className="create-project__form" onSubmit={handleSubmit}>
          {/* Prompt Section */}
          <div className="create-project__section">
            <div className="create-project__section-header">
              <label htmlFor="prompt" className="create-project__label">
                Tema del Video *
              </label>
              <button
                type="button"
                className="create-project__example-btn"
                onClick={fillExample}
              >
                Usar ejemplo
              </button>
            </div>
            <textarea
              id="prompt"
              className={`create-project__textarea ${errors.prompt ? 'create-project__textarea--error' : ''}`}
              value={prompt}
              onChange={handleInputChange('prompt')}
              placeholder={getRandomExample()}
              minLength={VALIDATION.prompt.minLength}
              maxLength={VALIDATION.prompt.maxLength}
              rows={4}
              aria-describedby="prompt-hint"
            />
            <div id="prompt-hint" className="create-project__hint">
              <span>
                {prompt.length}/{VALIDATION.prompt.maxLength} caracteres (mín.{' '}
                {VALIDATION.prompt.minLength})
              </span>
              {errors.prompt && (
                <span className="create-project__error">{errors.prompt}</span>
              )}
            </div>
          </div>

          {/* Images Section */}
          <div className="create-project__section">
            <ImageUploader
              images={images}
              onImagesChange={handleImagesChange}
              error={errors.images}
            />
          </div>

          {/* Script Section */}
          <div className="create-project__section">
            <label htmlFor="script" className="create-project__label">
              Script / Narración *
            </label>
            <textarea
              id="script"
              className={`create-project__textarea ${errors.script ? 'create-project__textarea--error' : ''}`}
              value={script}
              onChange={handleInputChange('script')}
              placeholder="Escribe el contenido completo que quieres narrar en el video..."
              minLength={VALIDATION.script.minLength}
              maxLength={VALIDATION.script.maxLength}
              rows={8}
              aria-describedby="script-hint"
            />
            <div id="script-hint" className="create-project__hint">
              <span>
                {script.length}/{VALIDATION.script.maxLength} caracteres (mín.{' '}
                {VALIDATION.script.minLength})
              </span>
              {errors.script && (
                <span className="create-project__error">{errors.script}</span>
              )}
            </div>
          </div>

          {/* Optional Fields */}
          <div className="create-project__section create-project__section--optional">
            <h3 className="create-project__section-title">Opciones Adicionales</h3>

            <div className="create-project__fields-row">
              <div className="create-project__field">
                <label htmlFor="title" className="create-project__label">
                  Título del Video
                </label>
                <input
                  id="title"
                  type="text"
                  className="create-project__input"
                  value={title}
                  onChange={handleInputChange('title')}
                  placeholder={DEFAULT_VALUES.title}
                />
              </div>

              <div className="create-project__field">
                <label htmlFor="subtitle" className="create-project__label">
                  Subtítulo
                </label>
                <input
                  id="subtitle"
                  type="text"
                  className="create-project__input"
                  value={subtitle}
                  onChange={handleInputChange('subtitle')}
                  placeholder={DEFAULT_VALUES.subtitle}
                />
              </div>
            </div>

            <div className="create-project__field">
              <label htmlFor="outroText" className="create-project__label">
                Texto de Cierre
              </label>
              <input
                id="outroText"
                type="text"
                className="create-project__input"
                value={outroText}
                onChange={handleInputChange('outroText')}
                placeholder={DEFAULT_VALUES.outroText}
              />
            </div>
          </div>

          {/* Submit Button */}
          <div className="create-project__actions">
            <button
              type="button"
              className="create-project__btn create-project__btn--secondary"
              onClick={handleReset}
              disabled={isSubmitting}
            >
              Limpiar
            </button>
            <button
              type="submit"
              className="create-project__btn create-project__btn--primary"
              disabled={isSubmitting}
            >
              {isSubmitting ? (
                <>
                  <span className="create-project__spinner" />
                  Creando Proyecto...
                </>
              ) : (
                'Crear Video'
              )}
            </button>
          </div>
        </form>
      ) : (
        projectId && (
          <div className="create-project__status-container">
            <ProjectStatus
              projectId={projectId}
              onComplete={handleComplete}
              onError={handleError}
            />
            <button
              className="create-project__btn create-project__btn--secondary create-project__btn--full"
              onClick={handleReset}
            >
              Crear Nuevo Video
            </button>
          </div>
        )
      )}
    </div>
  );
};