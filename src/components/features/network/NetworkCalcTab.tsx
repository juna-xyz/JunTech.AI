import React, { useState } from 'react';
import { useSettings } from '../../../context/SettingsContext';
import { CALC_COPY } from '../../../i18n/network/calc';
import { Choice } from '../blueprint/BlueprintFields';
import { CidrCalculator } from './CidrCalculator';
import { VlsmPlanner } from './VlsmPlanner';

type CalcMode = 'cidr' | 'vlsm';

export const NetworkCalcTab: React.FC = () => {
  const { language } = useSettings();
  const copy = CALC_COPY[language];
  const [mode, setMode] = useState<CalcMode>('cidr');

  return (
    <div className="space-y-6">
      <Choice<CalcMode>
        label={copy.modeLabel}
        options={[
          { id: 'cidr', label: copy.modeCidr },
          { id: 'vlsm', label: copy.modeVlsm },
        ]}
        value={mode}
        onChange={setMode}
        className="w-full sm:max-w-md"
      />

      {/* Both stay mounted so switching modes never throws away what was typed. */}
      <section hidden={mode !== 'cidr'} aria-labelledby="calc-cidr-heading">
        <h2 id="calc-cidr-heading" className="sr-only">
          {copy.modeCidr}
        </h2>
        <CidrCalculator />
      </section>
      <section hidden={mode !== 'vlsm'} aria-labelledby="calc-vlsm-heading">
        <h2 id="calc-vlsm-heading" className="sr-only">
          {copy.modeVlsm}
        </h2>
        <VlsmPlanner />
      </section>
    </div>
  );
};
