/**
 * ProjectStatus Component
 * 
 * Displays the status of video generation with progress indicator
 * and auto-refresh functionality
 */

import React, { useState, useEffect, useCallback, useRef } from 'react';
import { GenerationStatus, StatusResponse } from './types';

interface ProjectStatusProps {
  projectId: string;
  onComplete: (videoUrl: string) => void;
  onError: (error: string) => void;
}

const POLLING_INTERVAL = 5000; // 5 seconds

export const ProjectStatus: React.FC<ProjectStatusProps> = ({
  projectId,
  onComplete,
  onError,
}) => {
  const [status, setStatus] = useState<StatusResponse['data'] | null>(null);
  const [isLoading, setIsLoading] = useState(true);
  const [isRefreshing, setIsRefreshing] = useState(false);
  const pollIntervalRef = useRef<NodeJS.Timeout | null>(null);

  const API_BASE_URL = 'http://localhost:3001';

  // Fetch status from API
  const fetchStatus = useCallback(async (isManualRefresh = false) => {
    if (isManualRefresh) {
      setIsRefreshing(true);
    }

    try {
      const response = await fetch(`${API_BASE_URL}/api/projects/${projectId}/status`);
      
      if (!response.ok) {
        throw new Error('Failed to fetch status');
      }

      const data: StatusResponse = await response.json();

      if (data.success) {
        setStatus(data.data);

        // Check if generation is complete
        if (data.data.status === GenerationStatus.COMPLETED) {
          stopPolling();
          onComplete(data.data.videoUrl || '');
        } else if (data.data.status === GenerationStatus.FAILED) {
          stopPolling();
          onError(data.data.error || 'Video generation failed');
        }
      }
    } catch (error) {
      console.error('Error fetching status:', error);
      if (!isManualRefresh) {
        // Don't show error on initial load, just keep trying
      }
    } finally {
      setIsLoading(false);
      setIsRefreshing(false);
    }
  }, [projectId, onComplete, onError]);

  // Start polling
  const startPolling = useCallback(() => {
    if (pollIntervalRef.current) {
      return;
    }

    pollIntervalRef.current = setInterval(() => {
      fetchStatus();
    }, POLLING_INTERVAL);
  }, [fetchStatus]);

  // Stop polling
  const stopPolling = useCallback(() => {
    if (pollIntervalRef.current) {
      clearInterval(pollIntervalRef.current);
      pollIntervalRef.current = null;
    }
  }, []);

  // Initial fetch and start polling
  useEffect(() => {
    fetchStatus();
    startPolling();

    return () => {
      stopPolling();
    };
  }, [fetchStatus, startPolling, stopPolling]);

  // Cleanup on unmount
  useEffect(() => {
    return () => {
      stopPolling();
    };
  }, [stopPolling]);

  // Clean up object URL
  useEffect(() => {
    return () => {
      if (status?.videoUrl?.startsWith('blob:')) {
        URL.revokeObjectURL(status.videoUrl);
      }
    };
  }, [status?.videoUrl]);

  const handleManualRefresh = () => {
    fetchStatus(true);
  };

  const getStatusIcon = () => {
    switch (status?.status) {
      case GenerationStatus.PENDING:
        return (
          <svg width="24" height="24" viewBox="0 0 24 24" fill="none" stroke="currentColor" strokeWidth="2">
            <circle cx="12" cy="12" r="10" />
            <polyline points="12 6 12 12 16 14" />
          </svg>
        );
      case GenerationStatus.PROCESSING:
        return (
          <svg width="24" height="24" viewBox="0 0 24 24" fill="none" stroke="currentColor" strokeWidth="2" className="animate-spin">
            <path d="M21 12a9 9 0 11-6.219-8.56" />
          </svg>
        );
      case GenerationStatus.RENDERING:
        return (
          <svg width="24" height="24" viewBox="0 0 24 24" fill="none" stroke="currentColor" strokeWidth="2" className="animate-spin">
            <path d="M21 12a9 9 0 11-6.219-8.56" />
          </svg>
        );
      case GenerationStatus.COMPLETED:
        return (
          <svg width="24" height="24" viewBox="0 0 24 24" fill="none" stroke="currentColor" strokeWidth="2">
            <path d="M22 11.08V12a10 10 0 1 1-5.93-9.14" />
            <polyline points="22 4 12 14.01 9 11.01" />
          </svg>
        );
      case GenerationStatus.FAILED:
        return (
          <svg width="24" height="24" viewBox="0 0 24 24" fill="none" stroke="currentColor" strokeWidth="2">
            <circle cx="12" cy="12" r="10" />
            <line x1="15" y1="9" x2="9" y2="15" />
            <line x1="9" y1="9" x2="15" y2="15" />
          </svg>
        );
      default:
        return null;
    }
  };

  const getStatusText = () => {
    switch (status?.status) {
      case GenerationStatus.PENDING:
        return 'Esperando...';
      case GenerationStatus.PROCESSING:
        return 'Procesando con IA...';
      case GenerationStatus.RENDERING:
        return 'Renderizando video...';
      case GenerationStatus.COMPLETED:
        return '¡Video completado!';
      case GenerationStatus.FAILED:
        return 'Error en la generación';
      default:
        return 'Desconocido';
    }
  };

  const getStatusClass = () => {
    switch (status?.status) {
      case GenerationStatus.PENDING:
        return 'project-status--pending';
      case GenerationStatus.PROCESSING:
      case GenerationStatus.RENDERING:
        return 'project-status--processing';
      case GenerationStatus.COMPLETED:
        return 'project-status--completed';
      case GenerationStatus.FAILED:
        return 'project-status--failed';
      default:
        return '';
    }
  };

  if (isLoading) {
    return (
      <div className="project-status project-status--loading">
        <div className="project-status__spinner" />
        <p>Cargando estado...</p>
      </div>
    );
  }

  return (
    <div className={`project-status ${getStatusClass()}`}>
      <div className="project-status__header">
        <div className="project-status__icon">{getStatusIcon()}</div>
        <div className="project-status__info">
          <h3 className="project-status__title">Estado del Proyecto</h3>
          <p className="project-status__status">{getStatusText()}</p>
        </div>
        <button
          className="project-status__refresh"
          onClick={handleManualRefresh}
          disabled={isRefreshing || status?.status === GenerationStatus.COMPLETED}
          aria-label="Actualizar estado"
        >
          <svg
            width="20"
            height="20"
            viewBox="0 0 24 24"
            fill="none"
            stroke="currentColor"
            strokeWidth="2"
            className={isRefreshing ? 'animate-spin' : ''}
          >
            <polyline points="23 4 23 10 17 10" />
            <polyline points="1 20 1 14 7 14" />
            <path d="M3.51 9a9 9 0 0 1 14.85-3.36L23 10M1 14l4.64 4.36A9 9 0 0 0 20.49 15" />
          </svg>
        </button>
      </div>

      {/* Progress Bar */}
      {status && status.status !== GenerationStatus.COMPLETED && status.status !== GenerationStatus.FAILED && (
        <div className="project-status__progress">
          <div className="project-status__progress-bar">
            <div
              className="project-status__progress-fill"
              style={{ width: `${status.progress}%` }}
            />
          </div>
          <span className="project-status__progress-text">{status.progress}%</span>
        </div>
      )}

      {/* Message */}
      {status?.message && (
        <p className="project-status__message">{status.message}</p>
      )}

      {/* Log output */}
      {status?.log && (
        <pre className="project-status__log">{status.log}</pre>
      )}

      {/* Error message */}
      {status?.status === GenerationStatus.FAILED && status.error && (
        <div className="project-status__error">
          <p>{status.error}</p>
        </div>
      )}

      {/* Video preview when completed */}
      {status?.status === GenerationStatus.COMPLETED && status.videoUrl && (
        <div className="project-status__video">
          <h4>Video Generado</h4>
          <video
            controls
            className="project-status__video-player"
            src={`${window.location.origin}${status.videoUrl}`}
          >
            Tu navegador no soporta la reproducción de video.
          </video>
          <a
            href={`${window.location.origin}${status.videoUrl}`}
            download={`${projectId}.mp4`}
            className="project-status__download-btn"
          >
            <svg width="20" height="20" viewBox="0 0 24 24" fill="none" stroke="currentColor" strokeWidth="2">
              <path d="M21 15v4a2 2 0 0 1-2 2H5a2 2 0 0 1-2-2v-4" />
              <polyline points="7 10 12 15 17 10" />
              <line x1="12" y1="15" x2="12" y2="3" />
            </svg>
            Descargar Video
          </a>
        </div>
      )}

      {/* Timestamps */}
      {status && (
        <div className="project-status__timestamps">
          {status.createdAt && (
            <span>
              Iniciado: {new Date(status.createdAt).toLocaleString()}
            </span>
          )}
          {status.updatedAt && (
            <span>
              Actualizado: {new Date(status.updatedAt).toLocaleString()}
            </span>
          )}
        </div>
      )}
    </div>
  );
};