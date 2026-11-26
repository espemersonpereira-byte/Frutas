import React, { useState } from 'react';
import { Download, Smartphone, Share, PlusSquare, CheckCircle2, WifiOff, X } from 'lucide-react';
import { usePWAInstall } from '../hooks/usePWAInstall';

interface PWAInstallButtonProps {
  variant?: 'header' | 'hero';
}

export const PWAInstallButton: React.FC<PWAInstallButtonProps> = ({
  variant = 'header',
}) => {
  const { isInstallable, isInstalled, isIOS, install } = usePWAInstall();
  const [showGuideModal, setShowGuideModal] = useState(false);

  const handleInstallClick = async () => {
    if (isInstallable) {
      await install();
    } else {
      setShowGuideModal(true);
    }
  };

  if (isInstalled) {
    if (variant === 'hero') {
      return (
        <div className="inline-flex items-center gap-2 px-4 py-2.5 rounded-2xl bg-emerald-500/20 border border-emerald-400/40 text-emerald-200 text-xs font-semibold">
          <CheckCircle2 className="w-4 h-4 text-emerald-400 shrink-0" />
          <span>Instalado no Celular · Pronto para Jogar Offline</span>
        </div>
      );
    }
    return null;
  }

  return (
    <>
      {variant === 'hero' ? (
        <button
          onClick={handleInstallClick}
          className="w-full sm:w-auto min-h-[48px] px-6 py-3 rounded-2xl bg-gradient-to-r from-emerald-500 to-teal-600 hover:from-emerald-400 hover:to-teal-500 text-white font-bold text-sm shadow-lg shadow-emerald-950/50 border border-emerald-300/40 flex items-center justify-center gap-2.5 active:scale-95 transition-transform cursor-pointer whitespace-nowrap"
        >
          <Smartphone className="w-5 h-5 shrink-0" />
          <span>Instalar na Tela de Início (Offline)</span>
        </button>
      ) : (
        <button
          onClick={handleInstallClick}
          className="min-h-[44px] px-3.5 py-2 rounded-xl bg-emerald-500/20 hover:bg-emerald-500/30 border border-emerald-400/40 text-emerald-200 text-xs font-bold flex items-center gap-1.5 active:scale-95 transition-transform cursor-pointer whitespace-nowrap shrink-0"
          title="Instalar aplicativo no celular"
        >
          <Download className="w-4 h-4 text-emerald-300 shrink-0" />
          <span>Instalar App</span>
        </button>
      )}

      {showGuideModal && (
        <div className="fixed inset-0 z-50 flex items-center justify-center bg-slate-950/80 backdrop-blur-md p-4">
          <div className="w-full max-w-md rounded-3xl bg-slate-900 border border-rose-400/30 p-6 shadow-2xl text-white relative">
            <button
              onClick={() => setShowGuideModal(false)}
              className="absolute top-4 right-4 w-11 h-11 rounded-full bg-slate-800 hover:bg-slate-700 flex items-center justify-center text-slate-300 cursor-pointer"
              aria-label="Fechar"
            >
              <X className="w-5 h-5" />
            </button>

            <div className="flex items-center gap-4 mb-5">
              <img
                src="/icon.svg"
                alt="Ícone Fruta Crush Saga"
                referrerPolicy="no-referrer"
                className="w-16 h-16 rounded-2xl shadow-lg border-2 border-amber-300/60 shrink-0"
              />
              <div>
                <h3 className="text-xl font-display font-bold text-white">
                  Instalar Fruta Crush
                </h3>
                <p className="text-xs text-rose-200/80 mt-0.5">
                  Ícone na tela de início · 100% funcional sem internet
                </p>
              </div>
            </div>

            {isIOS ? (
              <div className="space-y-3 bg-slate-800/70 rounded-2xl p-4 border border-slate-700">
                <p className="text-xs font-bold text-amber-300">
                  Como instalar no iPhone ou iPad (Safari):
                </p>
                <div className="flex items-center gap-3 text-sm text-slate-200">
                  <div className="w-8 h-8 rounded-xl bg-rose-500/20 border border-rose-400/40 flex items-center justify-center shrink-0">
                    <Share className="w-4 h-4 text-rose-300" />
                  </div>
                  <span>
                    1. Toque no botão <strong>Compartilhar</strong> na barra do Safari.
                  </span>
                </div>
                <div className="flex items-center gap-3 text-sm text-slate-200">
                  <div className="w-8 h-8 rounded-xl bg-emerald-500/20 border border-emerald-400/40 flex items-center justify-center shrink-0">
                    <PlusSquare className="w-4 h-4 text-emerald-300" />
                  </div>
                  <span>
                    2. Escolha <strong>Adicionar à Tela de Início</strong>.
                  </span>
                </div>
              </div>
            ) : (
              <div className="space-y-3 bg-slate-800/70 rounded-2xl p-4 border border-slate-700">
                <p className="text-xs font-bold text-amber-300">
                  Como instalar no Android / Chrome:
                </p>
                <p className="text-sm text-slate-200 leading-relaxed">
                  1. Abra este jogo diretamente no navegador do seu celular (Chrome, Edge ou Samsung Internet).
                </p>
                <p className="text-sm text-slate-200 leading-relaxed">
                  2. Toque no menu <strong>⋮ (três pontos)</strong> no canto superior e selecione <strong>&ldquo;Instalar aplicativo&rdquo;</strong> ou <strong>&ldquo;Adicionar à tela inicial&rdquo;</strong>.
                </p>
              </div>
            )}

            <button
              onClick={() => setShowGuideModal(false)}
              className="mt-5 w-full min-h-[48px] rounded-2xl bg-gradient-to-r from-rose-500 to-amber-500 font-bold text-sm text-white shadow-lg active:scale-95 transition-transform cursor-pointer"
            >
              Entendi, Vamos Jogar!
            </button>
          </div>
        </div>
      )}
    </>
  );
};

export const OfflineBanner: React.FC = () => {
  const { isOnline } = usePWAInstall();
  if (isOnline) return null;

  return (
    <div className="fixed bottom-3 left-1/2 -translate-x-1/2 z-50 flex items-center gap-2 rounded-2xl bg-amber-500/95 px-4 py-2 text-xs font-bold text-slate-950 shadow-xl border border-amber-200">
      <WifiOff className="w-4 h-4 shrink-0" />
      <span>Modo Offline Ativo — Todas as 200 fases disponíveis!</span>
    </div>
  );
};
