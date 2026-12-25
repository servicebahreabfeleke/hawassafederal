import React, { useMemo, useState } from 'react';
import { Calculator, X } from 'lucide-react';
import {
  AuthUser,
  Citation,
  PlateCode,
  RoadUserCategoryId,
  SubCity,
  ViolationCatalogItem,
} from '../types/portal';
import { ROAD_USER_CATEGORIES, SUB_CITIES } from '../data/seedData';
import {
  calculateScheduleBFine,
  formatEtb,
  generateCitationRef,
} from '../utils/calculations';
import { EthiopianPlate } from './EthiopianPlate';

interface IssueCitationModalProps {
  catalog: ViolationCatalogItem[];
  officer: AuthUser;
  initialCategoryId?: RoadUserCategoryId;
  initialViolationCode?: string;
  onClose: () => void;
  onCreate: (citation: Citation) => void;
}

const REGION_OPTIONS = [
  { am: 'ሲዳ', en: 'SD', label: 'Sidama (ሲዳ)' },
  { am: 'አአ', en: 'AA', label: 'Addis Ababa (አአ)' },
  { am: 'ኦሮ', en: 'OR', label: 'Oromia (ኦሮ)' },
  { am: 'አማ', en: 'AM', label: 'Amhara (አማ)' },
  { am: 'ኢት', en: 'ET', label: 'Federal (ኢት)' },
];

export function IssueCitationModal({
  catalog,
  officer,
  initialCategoryId = 'private',
  initialViolationCode,
  onClose,
  onCreate,
}: IssueCitationModalProps) {
  const [categoryId, setCategoryId] = useState<RoadUserCategoryId>(initialCategoryId);
  const selectedCategory = ROAD_USER_CATEGORIES.find((x) => x.id === categoryId) ?? ROAD_USER_CATEGORIES[0];

  const applicableViolations = useMemo(
    () => catalog.filter((v) => v.applicableCategories.includes(categoryId)),
    [catalog, categoryId]
  );

  const [violationCode, setViolationCode] = useState<string>(
    initialViolationCode && catalog.some((v) => v.code === initialViolationCode)
      ? initialViolationCode
      : applicableViolations[0]?.code ?? catalog[0].code
  );

  const activeViolation =
    catalog.find((v) => v.code === violationCode) ?? applicableViolations[0] ?? catalog[0];

  const [driverName, setDriverName] = useState('');
  const [driverPhone, setDriverPhone] = useState('09');
  const [licenseNumber, setLicenseNumber] = useState('');
  const [vehicleOwner, setVehicleOwner] = useState('');
  const [confiscatedDocument, setConfiscatedDocument] = useState('None');

  const [plateCode, setPlateCode] = useState<PlateCode>(selectedCategory.defaultPlateCode);
  const [regionEn, setRegionEn] = useState('SD');
  const [plateNumber, setPlateNumber] = useState('');
  const [vehicleMakeModel, setVehicleMakeModel] = useState('');
  const [subCity, setSubCity] = useState<SubCity>(officer.subCity);
  const [checkpoint, setCheckpoint] = useState('Piassa Roundabout Post 1');
  const [capacity, setCapacity] = useState(selectedCategory.id === 'public_transport' ? 12 : selectedCategory.id === 'commercial' ? 10 : 5);
  const [actualLoad, setActualLoad] = useState(selectedCategory.id === 'public_transport' ? 12 : 2);
  const [repeatTier, setRepeatTier] = useState<1 | 2 | 3>(1);
  const [notes, setNotes] = useState('');
  const [error, setError] = useState('');

  const handleCategoryChange = (nextId: RoadUserCategoryId) => {
    setCategoryId(nextId);
    const cat = ROAD_USER_CATEGORIES.find((x) => x.id === nextId);
    if (cat) {
      setPlateCode(cat.defaultPlateCode);
      setCapacity(nextId === 'public_transport' ? 12 : nextId === 'commercial' ? 10 : nextId === 'bajaj_moto' ? 3 : nextId === 'private' ? 5 : 1);
      setActualLoad(nextId === 'public_transport' ? 12 : 1);
    }
    const nextApplicable = catalog.filter((v) => v.applicableCategories.includes(nextId));
    if (nextApplicable.length > 0 && !nextApplicable.some((v) => v.code === violationCode)) {
      setViolationCode(nextApplicable[0].code);
    }
  };

  const regionAm = REGION_OPTIONS.find((r) => r.en === regionEn)?.am ?? 'ሲዳ';

  const calc = useMemo(
    () =>
      calculateScheduleBFine({
        violation: activeViolation,
        category: selectedCategory,
        actualLoad,
        capacity,
        repeatTier,
      }),
    [activeViolation, selectedCategory, actualLoad, capacity, repeatTier]
  );

  const handleSubmit = (e: React.FormEvent) => {
    e.preventDefault();
    if (!driverName.trim() || !licenseNumber.trim()) {
      setError('Driver name and driving license / ID number are required.');
      return;
    }
    if (plateCode !== 0 && !plateNumber.trim()) {
      setError('Enter the vehicle license plate number.');
      return;
    }

    const issuedIso = '2026-12-24T10:30:00Z';
    const dueIso = '2027-01-03T23:59:59Z';
    const refNo = generateCitationRef();

    const newCitation: Citation = {
      id: `cit-${Date.now()}`,
      refNo,
      issuedAt: issuedIso,
      dueDate: dueIso,
      categoryId,
      subCity,
      checkpoint: checkpoint.trim() || `${subCity} Post 1`,
      officerName: officer.name,
      officerBadge: officer.badgeNumber,
      driverName: driverName.trim(),
      driverPhone: driverPhone.trim() || '0911000000',
      licenseNumber: licenseNumber.trim(),
      vehicleOwner: vehicleOwner.trim() || driverName.trim(),
      confiscatedDocument: confiscatedDocument.trim() || 'None',
      documentReleased: confiscatedDocument === 'None',
      plateCode: categoryId === 'pedestrian' || categoryId === 'animal_cart' ? 0 : plateCode,
      regionAm,
      regionEn,
      plateNumber: categoryId === 'pedestrian' || categoryId === 'animal_cart' ? '' : plateNumber.trim().toUpperCase(),
      vehicleMakeModel:
        vehicleMakeModel.trim() ||
        (categoryId === 'pedestrian' ? 'Pedestrian' : categoryId === 'animal_cart' ? 'Horse Cart (Gari)' : 'Passenger Vehicle'),
      serviceType: selectedCategory.labelEn,
      transitRoute: `${subCity} Urban Corridor`,
      transitAssociation: 'Independent',
      capacity,
      actualLoad,
      violationCode: activeViolation.code,
      violationTitleEn: activeViolation.titleEn,
      violationTitleAm: activeViolation.titleAm,
      baseFineEtb: calc.baseFineEtb,
      overloadingSurchargeEtb: calc.overloadingSurchargeEtb,
      repeatOffenseMultiplier: calc.repeatOffenseMultiplier,
      subtotalEtb: calc.subtotalEtb,
      lateFeeEtb: 0,
      totalEtb: calc.totalEtb,
      demeritPoints: calc.demeritPoints,
      status: 'grace',
      notes: notes.trim() || `Recorded at ${subCity} checkpoint under ${activeViolation.sectionRef}.`,
      timeline: [
        {
          id: `t-${Date.now()}`,
          timestamp: issuedIso,
          actor: officer.name,
          event: 'Citation issued',
          detail: `Issued ${refNo} under ${activeViolation.code}. 10-day grace deadline: 03 Jan 2027.`,
        },
      ],
    };

    onCreate(newCitation);
  };

  return (
    <div className="fixed inset-0 z-50 flex items-center justify-center bg-slate-900/50 p-3 sm:p-6" role="dialog" aria-modal="true" aria-labelledby="issue-modal-title">
      <div className="flex max-h-[92vh] w-full max-w-4xl flex-col overflow-hidden rounded-xl border border-[#E2E8E5] bg-white shadow-2xl">
        {/* Header */}
        <div className="flex items-center justify-between border-b border-[#E2E8E5] px-6 py-4">
          <div className="flex items-center gap-2.5">
            <Calculator className="h-5 w-5 text-[#0B5D4A]" aria-hidden="true" />
            <div>
              <h2 id="issue-modal-title" className="text-base font-semibold text-slate-900">
                Issue traffic citation
              </h2>
              <p className="text-xs text-slate-500">
                Schedule B live fine calculator · FDRE Proclamation 1274/2022
              </p>
            </div>
          </div>
          <button
            type="button"
            onClick={onClose}
            className="rounded-lg p-1.5 text-slate-400 hover:bg-slate-100 hover:text-slate-900"
            aria-label="Close modal"
          >
            <X className="h-5 w-5" />
          </button>
        </div>

        {/* Form Body */}
        <form onSubmit={handleSubmit} className="grid flex-1 grid-cols-1 overflow-y-auto lg:grid-cols-12">
          <div className="space-y-5 p-6 lg:col-span-8">
            {/* Road User Category & Violation */}
            <div className="grid grid-cols-1 gap-4 sm:grid-cols-2">
              <div>
                <label className="block text-xs font-medium text-slate-700">Road user category</label>
                <select
                  value={categoryId}
                  onChange={(e) => handleCategoryChange(e.target.value as RoadUserCategoryId)}
                  className="mt-1 block w-full rounded-lg border border-[#E2E8E5] bg-white px-3 py-2 text-sm focus:border-[#0B5D4A] focus:outline-none"
                >
                  {ROAD_USER_CATEGORIES.map((cat) => (
                    <option key={cat.id} value={cat.id}>
                      {cat.labelEn} ({cat.labelAm}) · {cat.fineMultiplier}×
                    </option>
                  ))}
                </select>
              </div>

              <div>
                <label className="block text-xs font-medium text-slate-700">Repeat offense tier</label>
                <select
                  value={repeatTier}
                  onChange={(e) => setRepeatTier(Number(e.target.value) as 1 | 2 | 3)}
                  className="mt-1 block w-full rounded-lg border border-[#E2E8E5] bg-white px-3 py-2 text-sm focus:border-[#0B5D4A] focus:outline-none"
                >
                  <option value={1}>1st offense (1.0× base fine)</option>
                  <option value={2}>2nd offense in 12m (1.5× multiplier)</option>
                  <option value={3}>3rd+ offense in 12m (2.0× +1 pt)</option>
                </select>
              </div>
            </div>

            <div>
              <label className="block text-xs font-medium text-slate-700">Violation code (Schedule B)</label>
              <select
                value={violationCode}
                onChange={(e) => setViolationCode(e.target.value)}
                className="mt-1 block w-full rounded-lg border border-[#E2E8E5] bg-white px-3 py-2 text-sm focus:border-[#0B5D4A] focus:outline-none"
              >
                {applicableViolations.map((v) => (
                  <option key={v.code} value={v.code}>
                    {v.code} — {v.titleEn} ({v.baseFineEtb} ETB base)
                  </option>
                ))}
              </select>
            </div>

            {/* Driver Fields */}
            <div className="grid grid-cols-1 gap-4 border-t border-[#E2E8E5] pt-4 sm:grid-cols-2">
              <div>
                <label className="block text-xs font-medium text-slate-700">Offender / driver name *</label>
                <input
                  type="text"
                  value={driverName}
                  onChange={(e) => setDriverName(e.target.value)}
                  placeholder="e.g. Getachew Bekele"
                  className="mt-1 block w-full rounded-lg border border-[#E2E8E5] px-3 py-2 text-sm focus:border-[#0B5D4A] focus:outline-none"
                />
              </div>
              <div>
                <label className="block text-xs font-medium text-slate-700">Phone number (SMS)</label>
                <input
                  type="tel"
                  value={driverPhone}
                  onChange={(e) => setDriverPhone(e.target.value)}
                  placeholder="0911223344"
                  className="mt-1 block w-full rounded-lg border border-[#E2E8E5] px-3 py-2 font-mono text-sm focus:border-[#0B5D4A] focus:outline-none"
                />
              </div>
              <div>
                <label className="block text-xs font-medium text-slate-700">Driving license / ID no. *</label>
                <input
                  type="text"
                  value={licenseNumber}
                  onChange={(e) => setLicenseNumber(e.target.value)}
                  placeholder="e.g. 582014"
                  className="mt-1 block w-full rounded-lg border border-[#E2E8E5] px-3 py-2 font-mono text-sm focus:border-[#0B5D4A] focus:outline-none"
                />
              </div>
              <div>
                <label className="block text-xs font-medium text-slate-700">Confiscated document</label>
                <select
                  value={confiscatedDocument}
                  onChange={(e) => setConfiscatedDocument(e.target.value)}
                  className="mt-1 block w-full rounded-lg border border-[#E2E8E5] bg-white px-3 py-2 text-sm focus:border-[#0B5D4A] focus:outline-none"
                >
                  <option value="None">None</option>
                  <option value={`Driving License (#${licenseNumber || 'pending'})`}>Driving license</option>
                  <option value="Vehicle Registration Libre">Vehicle registration (Libre)</option>
                  <option value="Annual Inspection Certificate (Bolo)">Inspection certificate (Bolo)</option>
                </select>
              </div>
            </div>

            {/* Vehicle & Plate Fields */}
            {categoryId !== 'pedestrian' && categoryId !== 'animal_cart' && (
              <div className="grid grid-cols-1 gap-4 border-t border-[#E2E8E5] pt-4 sm:grid-cols-3">
                <div>
                  <label className="block text-xs font-medium text-slate-700">Plate code</label>
                  <select
                    value={plateCode}
                    onChange={(e) => setPlateCode(Number(e.target.value) as PlateCode)}
                    className="mt-1 block w-full rounded-lg border border-[#E2E8E5] bg-white px-3 py-2 text-sm focus:border-[#0B5D4A] focus:outline-none"
                  >
                    <option value={1}>Code 1 · Taxi / Public</option>
                    <option value={2}>Code 2 · Private</option>
                    <option value={3}>Code 3 · Commercial</option>
                    <option value={4}>Code 4 · Government</option>
                    <option value={5}>Code 5 · NGO / Dip.</option>
                  </select>
                </div>
                <div>
                  <label className="block text-xs font-medium text-slate-700">Region</label>
                  <select
                    value={regionEn}
                    onChange={(e) => setRegionEn(e.target.value)}
                    className="mt-1 block w-full rounded-lg border border-[#E2E8E5] bg-white px-3 py-2 text-sm focus:border-[#0B5D4A] focus:outline-none"
                  >
                    {REGION_OPTIONS.map((r) => (
                      <option key={r.en} value={r.en}>
                        {r.label}
                      </option>
                    ))}
                  </select>
                </div>
                <div>
                  <label className="block text-xs font-medium text-slate-700">Plate number *</label>
                  <input
                    type="text"
                    value={plateNumber}
                    onChange={(e) => setPlateNumber(e.target.value.toUpperCase())}
                    placeholder="B44812"
                    className="mt-1 block w-full rounded-lg border border-[#E2E8E5] px-3 py-2 font-mono text-sm uppercase focus:border-[#0B5D4A] focus:outline-none"
                  />
                </div>
              </div>
            )}

            <div className="grid grid-cols-1 gap-4 sm:grid-cols-2">
              <div>
                <label className="block text-xs font-medium text-slate-700">Sub-city corridor</label>
                <select
                  value={subCity}
                  onChange={(e) => setSubCity(e.target.value as SubCity)}
                  className="mt-1 block w-full rounded-lg border border-[#E2E8E5] bg-white px-3 py-2 text-sm focus:border-[#0B5D4A] focus:outline-none"
                >
                  {SUB_CITIES.map((sc) => (
                    <option key={sc} value={sc}>
                      {sc}
                    </option>
                  ))}
                </select>
              </div>
              <div>
                <label className="block text-xs font-medium text-slate-700">Checkpoint location</label>
                <input
                  type="text"
                  value={checkpoint}
                  onChange={(e) => setCheckpoint(e.target.value)}
                  className="mt-1 block w-full rounded-lg border border-[#E2E8E5] px-3 py-2 text-sm focus:border-[#0B5D4A] focus:outline-none"
                />
              </div>
            </div>

            {/* Load / Capacity when overloading applies */}
            {activeViolation.overloadingAllowed && (
              <div className="grid grid-cols-2 gap-4 rounded-lg border border-[#E2E8E5] bg-slate-50/70 p-4">
                <div>
                  <label className="block text-xs font-medium text-slate-700">Certified capacity</label>
                  <input
                    type="number"
                    min={1}
                    value={capacity}
                    onChange={(e) => setCapacity(Math.max(1, Number(e.target.value)))}
                    className="mt-1 block w-full rounded-lg border border-[#E2E8E5] bg-white px-3 py-1.5 font-mono text-sm"
                  />
                </div>
                <div>
                  <label className="block text-xs font-medium text-slate-700">Actual onboard load</label>
                  <input
                    type="number"
                    min={1}
                    value={actualLoad}
                    onChange={(e) => setActualLoad(Math.max(1, Number(e.target.value)))}
                    className="mt-1 block w-full rounded-lg border border-[#E2E8E5] bg-white px-3 py-1.5 font-mono text-sm"
                  />
                </div>
                <p className="col-span-2 text-xs text-slate-600">
                  Excess surcharge rate: <strong className="font-mono">{activeViolation.perExcessUnitEtb} ETB</strong> per excess passenger / metric ton.
                </p>
              </div>
            )}

            <div className="grid grid-cols-1 gap-4 sm:grid-cols-2">
              <div>
                <label className="block text-xs font-medium text-slate-700">Vehicle owner (if different)</label>
                <input
                  type="text"
                  value={vehicleOwner}
                  onChange={(e) => setVehicleOwner(e.target.value)}
                  placeholder="Optional"
                  className="mt-1 block w-full rounded-lg border border-[#E2E8E5] px-3 py-2 text-sm focus:border-[#0B5D4A] focus:outline-none"
                />
              </div>
              <div>
                <label className="block text-xs font-medium text-slate-700">Make / model</label>
                <input
                  type="text"
                  value={vehicleMakeModel}
                  onChange={(e) => setVehicleMakeModel(e.target.value)}
                  placeholder="e.g. Toyota Hiace"
                  className="mt-1 block w-full rounded-lg border border-[#E2E8E5] px-3 py-2 text-sm focus:border-[#0B5D4A] focus:outline-none"
                />
              </div>
            </div>

            <div>
              <label className="block text-xs font-medium text-slate-700">Officer notes</label>
              <textarea
                rows={2}
                value={notes}
                onChange={(e) => setNotes(e.target.value)}
                placeholder="Observation details, weather/traffic context, witness notes..."
                className="mt-1 block w-full rounded-lg border border-[#E2E8E5] px-3 py-2 text-sm focus:border-[#0B5D4A] focus:outline-none"
              />
            </div>

            {error && (
              <p className="rounded-md bg-[#FEE2E2] px-3 py-2 text-xs font-medium text-[#991B1B]" role="alert">
                {error}
              </p>
            )}
          </div>

          {/* Right Live Statutory Summary Sidebar */}
          <div className="flex flex-col justify-between border-t border-[#E2E8E5] bg-slate-50/80 p-6 lg:col-span-4 lg:border-l lg:border-t-0">
            <div className="space-y-5">
              <div>
                <p className="text-xs font-semibold text-slate-900">Plate preview</p>
                <div className="mt-3">
                  <EthiopianPlate
                    code={categoryId === 'pedestrian' || categoryId === 'animal_cart' ? 0 : plateCode}
                    regionAm={regionAm}
                    regionEn={regionEn}
                    plateNumber={plateNumber || 'A12345'}
                  />
                </div>
              </div>

              <div className="border-t border-[#E2E8E5] pt-4">
                <p className="text-xs font-semibold text-slate-900">Live Schedule B calculation</p>
                <p className="mt-0.5 text-[11px] text-slate-500">{activeViolation.sectionRef}</p>

                <dl className="mt-3 divide-y divide-[#E2E8E5] text-xs">
                  <div className="flex justify-between py-2">
                    <dt className="text-slate-600">Scaled base fine</dt>
                    <dd className="font-mono tabular-nums text-slate-900">{formatEtb(calc.baseFineEtb)}</dd>
                  </div>
                  <div className="flex justify-between py-2">
                    <dt className="text-slate-600">Overloading surcharge</dt>
                    <dd className="font-mono tabular-nums text-slate-900">{formatEtb(calc.overloadingSurchargeEtb)}</dd>
                  </div>
                  <div className="flex justify-between py-2">
                    <dt className="text-slate-600">Repeat multiplier</dt>
                    <dd className="font-mono tabular-nums text-slate-900">{calc.repeatOffenseMultiplier.toFixed(1)}×</dd>
                  </div>
                  <div className="flex justify-between py-2">
                    <dt className="text-slate-600">Demerit points</dt>
                    <dd className="font-mono font-semibold tabular-nums text-slate-900">+{calc.demeritPoints} pts</dd>
                  </div>
                  <div className="flex justify-between py-3 text-sm font-semibold">
                    <dt className="text-slate-900">Total due (10d grace)</dt>
                    <dd className="font-mono tabular-nums text-[#0B5D4A]">{formatEtb(calc.totalEtb)}</dd>
                  </div>
                </dl>
                <p className="mt-2 text-[11px] leading-relaxed text-slate-500">
                  Grace deadline: 03 Jan 2027. After Day 10, a 10% late fee plus 2% weekly accrual applies automatically.
                </p>
              </div>
            </div>

            <div className="mt-6 flex flex-col gap-2">
              <button
                type="submit"
                className="w-full rounded-lg bg-[#0B5D4A] px-4 py-2.5 text-sm font-semibold text-white transition-colors hover:bg-[#08493A]"
              >
                Issue citation &amp; queue SMS
              </button>
              <button
                type="button"
                onClick={onClose}
                className="w-full rounded-lg border border-[#E2E8E5] bg-white px-4 py-2 text-xs font-medium text-slate-700 hover:bg-slate-50"
              >
                Cancel
              </button>
            </div>
          </div>
        </form>
      </div>
    </div>
  );
}
