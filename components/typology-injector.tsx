'use client';

import { useEffect } from 'react';
import { usePipeline } from '@/components/pipeline-provider';

export function TypologyInjector() {
  const { operationalRegister } = usePipeline();

  useEffect(() => {
    const html = document.documentElement;
    html.classList.remove('register-sli-si', 'register-sli-te');
    if (operationalRegister === 'SLI-Si') {
      html.classList.add('register-sli-si');
    } else {
      html.classList.add('register-sli-te');
    }
  }, [operationalRegister]);

  return null;
}
