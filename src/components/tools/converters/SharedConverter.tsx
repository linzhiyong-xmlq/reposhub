'use client';

import React, { useState, useEffect } from 'react';
import { Tool } from '../../../lib/tools';
import s from './Converter.module.css';

interface Props {
    tool?: Tool;
}

// Reusable unit definition
export type UnitDef = {
    id: string;
    name: string;
    // factor: how much of the BASE UNIT is 1 of THIS unit?
    // e.g. if base is 'meter', then 1 km = 1000 meters, so factor=1000.
    factor?: number;
    // custom functions exist for non-linear scale like Temperature
    toBase?: (val: number) => number;
    fromBase?: (val: number) => number;
};

// Conversion Dictionary for the 8 major converter families
const CONVERSION_DICTS: Record<string, { baseUnit: string, units: UnitDef[] }> = {
    'length-converter': {
        baseUnit: 'm',
        units: [
            { id: 'm', name: 'Meters (m)', factor: 1 },
            { id: 'km', name: 'Kilometers (km)', factor: 1000 },
            { id: 'cm', name: 'Centimeters (cm)', factor: 0.01 },
            { id: 'mm', name: 'Millimeters (mm)', factor: 0.001 },
            { id: 'mi', name: 'Miles (mi)', factor: 1609.344 },
            { id: 'yd', name: 'Yards (yd)', factor: 0.9144 },
            { id: 'ft', name: 'Feet (ft)', factor: 0.3048 },
            { id: 'in', name: 'Inches (in)', factor: 0.0254 }
        ]
    },
    'weight-converter': {
        baseUnit: 'kg',
        units: [
            { id: 'kg', name: 'Kilograms (kg)', factor: 1 },
            { id: 'g', name: 'Grams (g)', factor: 0.001 },
            { id: 'mg', name: 'Milligrams (mg)', factor: 0.000001 },
            { id: 'lb', name: 'Pounds (lb)', factor: 0.453592 },
            { id: 'oz', name: 'Ounces (oz)', factor: 0.0283495 },
            { id: 't', name: 'Metric Tons (t)', factor: 1000 },
            { id: 'ust', name: 'US Tons', factor: 907.185 }
        ]
    },
    'temperature-converter': {
        baseUnit: 'C',
        units: [
            {
                id: 'C', name: 'Celsius (°C)',
                toBase: (v) => v, fromBase: (v) => v
            },
            {
                id: 'F', name: 'Fahrenheit (°F)',
                toBase: (v) => (v - 32) * 5 / 9,
                fromBase: (v) => (v * 9 / 5) + 32
            },
            {
                id: 'K', name: 'Kelvin (K)',
                toBase: (v) => v - 273.15,
                fromBase: (v) => v + 273.15
            }
        ]
    },
    'area-converter': {
        baseUnit: 'sq_m',
        units: [
            { id: 'sq_m', name: 'Square Meters (m²)', factor: 1 },
            { id: 'sq_km', name: 'Square Kilometers (km²)', factor: 1000000 },
            { id: 'ha', name: 'Hectares (ha)', factor: 10000 },
            { id: 'acre', name: 'Acres (ac)', factor: 4046.85642 },
            { id: 'sq_mi', name: 'Square Miles (mi²)', factor: 2589988.11 },
            { id: 'sq_yd', name: 'Square Yards (yd²)', factor: 0.836127 },
            { id: 'sq_ft', name: 'Square Feet (ft²)', factor: 0.092903 },
            { id: 'sq_in', name: 'Square Inches (in²)', factor: 0.00064516 }
        ]
    },
    'volume-converter': {
        baseUnit: 'l',
        units: [
            { id: 'l', name: 'Liters (L)', factor: 1 },
            { id: 'ml', name: 'Milliliters (mL)', factor: 0.001 },
            { id: 'c_m', name: 'Cubic Meters (m³)', factor: 1000 },
            { id: 'gal_us', name: 'US Gallons (gal)', factor: 3.78541 },
            { id: 'qt_us', name: 'US Quarts (qt)', factor: 0.946353 },
            { id: 'pt_us', name: 'US Pints (pt)', factor: 0.473176 },
            { id: 'cup_us', name: 'US Cups', factor: 0.24 },
            { id: 'fl_oz_us', name: 'US Fluid Ounces (fl oz)', factor: 0.0295735 }
        ]
    },
    'speed-converter': {
        baseUnit: 'm_s',
        units: [
            { id: 'm_s', name: 'Meters per Second (m/s)', factor: 1 },
            { id: 'km_h', name: 'Kilometers per Hour (km/h)', factor: 0.277778 },
            { id: 'mi_h', name: 'Miles per Hour (mph)', factor: 0.44704 },
            { id: 'knot', name: 'Knots (kn)', factor: 0.514444 },
            { id: 'ft_s', name: 'Feet per Second (ft/s)', factor: 0.3048 }
        ]
    },
    'time-converter': {
        baseUnit: 's',
        units: [
            { id: 'ms', name: 'Milliseconds (ms)', factor: 0.001 },
            { id: 's', name: 'Seconds (s)', factor: 1 },
            { id: 'min', name: 'Minutes (min)', factor: 60 },
            { id: 'h', name: 'Hours (h)', factor: 3600 },
            { id: 'd', name: 'Days (d)', factor: 86400 },
            { id: 'wk', name: 'Weeks (wk)', factor: 604800 },
            { id: 'mo', name: 'Months (mo, 30 days)', factor: 2592000 },
            { id: 'yr', name: 'Years (yr, 365 days)', factor: 31536000 }
        ]
    },
    'data-storage-converter': {
        baseUnit: 'B',
        units: [
            { id: 'b', name: 'Bits (b)', factor: 0.125 },
            { id: 'B', name: 'Bytes (B)', factor: 1 },
            { id: 'KB', name: 'Kilobytes (KB)', factor: 1024 },
            { id: 'MB', name: 'Megabytes (MB)', factor: 1048576 },
            { id: 'GB', name: 'Gigabytes (GB)', factor: 1073741824 },
            { id: 'TB', name: 'Terabytes (TB)', factor: 1099511627776 },
            { id: 'PB', name: 'Petabytes (PB)', factor: 1125899906842624 }
        ]
    },
    'pressure-converter': {
        baseUnit: 'Pa',
        units: [
            { id: 'Pa', name: 'Pascal (Pa)', factor: 1 },
            { id: 'kPa', name: 'Kilopascal (kPa)', factor: 1000 },
            { id: 'bar', name: 'Bar', factor: 100000 },
            { id: 'psi', name: 'Pound per square inch (psi)', factor: 6894.76 },
            { id: 'atm', name: 'Standard atmosphere (atm)', factor: 101325 },
            { id: 'Torr', name: 'Torr', factor: 133.322 }
        ]
    },
    'energy-converter': {
        baseUnit: 'J',
        units: [
            { id: 'J', name: 'Joule (J)', factor: 1 },
            { id: 'kJ', name: 'Kilojoule (kJ)', factor: 1000 },
            { id: 'cal', name: 'Gram calorie (cal)', factor: 4.184 },
            { id: 'kcal', name: 'Kilocalorie (kcal)', factor: 4184 },
            { id: 'Wh', name: 'Watt-hour (Wh)', factor: 3600 },
            { id: 'kWh', name: 'Kilowatt-hour (kWh)', factor: 3600000 },
            { id: 'eV', name: 'Electronvolt (eV)', factor: 1.602176634e-19 }
        ]
    },
    'power-converter': {
        baseUnit: 'W',
        units: [
            { id: 'W', name: 'Watt (W)', factor: 1 },
            { id: 'kW', name: 'Kilowatt (kW)', factor: 1000 },
            { id: 'MW', name: 'Megawatt (MW)', factor: 1000000 },
            { id: 'hp', name: 'Horsepower (hp)', factor: 745.699872 }
        ]
    },
    'frequency-converter': {
        baseUnit: 'Hz',
        units: [
            { id: 'Hz', name: 'Hertz (Hz)', factor: 1 },
            { id: 'kHz', name: 'Kilohertz (kHz)', factor: 1000 },
            { id: 'MHz', name: 'Megahertz (MHz)', factor: 1000000 },
            { id: 'GHz', name: 'Gigahertz (GHz)', factor: 1000000000 }
        ]
    },
    'force-converter': {
        baseUnit: 'N',
        units: [
            { id: 'N', name: 'Newton (N)', factor: 1 },
            { id: 'kN', name: 'Kilonewton (kN)', factor: 1000 },
            { id: 'lbf', name: 'Pound-force (lbf)', factor: 4.44822 }
        ]
    },
    'electric-current-converter': {
        baseUnit: 'A',
        units: [
            { id: 'A', name: 'Ampere (A)', factor: 1 },
            { id: 'mA', name: 'Milliampere (mA)', factor: 0.001 },
            { id: 'kA', name: 'Kiloampere (kA)', factor: 1000 }
        ]
    },
    'voltage-converter': {
        baseUnit: 'V',
        units: [
            { id: 'V', name: 'Volt (V)', factor: 1 },
            { id: 'mV', name: 'Millivolt (mV)', factor: 0.001 },
            { id: 'kV', name: 'Kilovolt (kV)', factor: 1000 }
        ]
    },
    'resistance-converter': {
        baseUnit: 'ohm',
        units: [
            { id: 'ohm', name: 'Ohm (Ω)', factor: 1 },
            { id: 'kohm', name: 'Kiloohm (kΩ)', factor: 1000 },
            { id: 'Mohm', name: 'Megaohm (MΩ)', factor: 1000000 }
        ]
    }
};

export default function SharedConverter({ tool }: Props) {
    const slug = tool?.slug || 'length-converter';

    let defaultDict = CONVERSION_DICTS['length-converter'];
    let defaultFrom = defaultDict.units[0].id;
    let defaultTo = defaultDict.units[1 > defaultDict.units.length - 1 ? 0 : 1].id;

    // Advanced Slug Auto-Detection
    // if slug = 'pounds-to-kg-converter', we need to match it!
    const directMatch = CONVERSION_DICTS[slug];
    if (directMatch) {
        defaultDict = directMatch;
        defaultFrom = defaultDict.units[0].id;
        defaultTo = defaultDict.units[1 > defaultDict.units.length - 1 ? 0 : 1].id;
    } else {
        // Try to fuzzy match a specific conversion tool
        const parts = slug.replace('-converter', '').split('-to-');
        if (parts.length === 2) {
            const [fromStr, toStr] = parts;
            // Iterate all dicts to find what properties these belong to
            let found = false;
            for (const key of Object.keys(CONVERSION_DICTS)) {
                const dict = CONVERSION_DICTS[key];
                const findRegexMatch = (str: string) => {
                    return dict.units.find(u =>
                        u.id.toLowerCase() === str.toLowerCase() ||
                        u.name.toLowerCase().includes(str.toLowerCase()) ||
                        u.name.toLowerCase().includes(str.replace(/s$/, '').toLowerCase()) // handle plurals
                    );
                };

                const fromUnitMatch = findRegexMatch(fromStr);
                const toUnitMatch = findRegexMatch(toStr);

                if (fromUnitMatch && toUnitMatch) {
                    defaultDict = dict;
                    defaultFrom = fromUnitMatch.id;
                    defaultTo = toUnitMatch.id;
                    found = true;
                    break;
                }
            }
        }
    }

    const units = defaultDict.units;

    // State
    const [fromUnit, setFromUnit] = useState<string>(defaultFrom);
    const [toUnit, setToUnit] = useState<string>(defaultTo);
    const [fromValue, setFromValue] = useState<string>('1');
    const [toValue, setToValue] = useState<string>('');

    // Active tool title
    const toolTitle = tool?.name || 'Unit Converter';

    // Helper to perform calculation
    const calculate = (valStr: string, sourceUnitId: string, targetUnitId: string): string => {
        if (!valStr || isNaN(Number(valStr))) return '';

        const val = Number(valStr);
        const sourceUnit = units.find(u => u.id === sourceUnitId)!;
        const targetUnit = units.find(u => u.id === targetUnitId)!;

        // 1. Convert to Base Unit
        let baseVal = 0;
        if (sourceUnit.toBase) {
            baseVal = sourceUnit.toBase(val);
        } else if (sourceUnit.factor !== undefined) {
            baseVal = val * sourceUnit.factor;
        }

        // 2. Convert from Base Unit to Target Unit
        let targetVal = 0;
        if (targetUnit.fromBase) {
            targetVal = targetUnit.fromBase(baseVal);
        } else if (targetUnit.factor !== undefined) {
            targetVal = baseVal / targetUnit.factor;
        }

        // 3. Format avoiding scientific notation for manageable sizes, handle floating point weirdness
        // Simple fixed limits to retain precision
        let formatStr = Number(targetVal.toPrecision(10)).toString();
        // Remove trailing zeroes from decimal
        if (formatStr.includes('.')) {
            formatStr = formatStr.replace(/\.?0+$/, '');
        }

        return formatStr;
    };

    // Calculate when From Value, From Unit, or To Unit changes
    useEffect(() => {
        const result = calculate(fromValue, fromUnit, toUnit);
        setToValue(result);
        // eslint-disable-next-line react-hooks/exhaustive-deps
    }, [fromValue, fromUnit, toUnit, slug]);

    // Reverse conversion when To Value is manually changed
    const handleToValueChange = (e: React.ChangeEvent<HTMLInputElement>) => {
        const val = e.target.value;
        setToValue(val);
        const invResult = calculate(val, toUnit, fromUnit);
        setFromValue(invResult);
    };

    const handleSwap = () => {
        const tempUnit = fromUnit;
        setFromUnit(toUnit);
        setToUnit(tempUnit);

        const tempVal = fromValue;
        setFromValue(toValue);
        setToValue(tempVal);
    };

    return (
        <div className={s.wrapper}>
            <div className={s.converterGrid}>

                {/* FROM Panel */}
                <div className={`${s.panel} ${s.panelFrom}`}>
                    <div className={s.formGroup}>
                        <label className={s.label}>From</label>
                        <select
                            className={s.select}
                            value={fromUnit}
                            onChange={(e) => setFromUnit(e.target.value)}
                        >
                            {units.map((u) => (
                                <option key={`from-${u.id}`} value={u.id}>{u.name}</option>
                            ))}
                        </select>
                    </div>
                    <div className={s.formGroup} style={{ marginTop: '0.5rem' }}>
                        <input
                            type="number"
                            className={s.input}
                            value={fromValue}
                            onChange={(e) => setFromValue(e.target.value)}
                            placeholder="0"
                        />
                    </div>
                </div>

                {/* SWAP Actions */}
                <div className={s.swapWrapper}>
                    <button
                        className={s.swapBtn}
                        onClick={handleSwap}
                        title="Swap Units"
                        aria-label="Swap from and to units"
                    >
                        <svg viewBox="0 0 24 24" fill="none" stroke="currentColor" strokeWidth="2" strokeLinecap="round" strokeLinejoin="round">
                            <path d="M7 10v12" />
                            <path d="M11 18l-4 4-4-4" />
                            <path d="M17 14V2" />
                            <path d="M21 6l-4-4-4 4" />
                        </svg>
                    </button>
                </div>

                {/* TO Panel */}
                <div className={`${s.panel} ${s.panelTo}`}>
                    <div className={s.formGroup}>
                        <label className={s.label}>To</label>
                        <select
                            className={s.select}
                            value={toUnit}
                            onChange={(e) => setToUnit(e.target.value)}
                        >
                            {units.map((u) => (
                                <option key={`to-${u.id}`} value={u.id}>{u.name}</option>
                            ))}
                        </select>
                    </div>
                    <div className={s.formGroup} style={{ marginTop: '0.5rem' }}>
                        <input
                            type="number"
                            className={s.input}
                            value={toValue}
                            onChange={handleToValueChange}
                            placeholder="0"
                        />
                    </div>
                </div>

            </div>
        </div>
    );
}
