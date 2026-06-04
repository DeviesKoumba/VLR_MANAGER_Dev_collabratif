/**
 * ui/index.jsx — Composants de base VLR Manager
 * Design System : Tailwind v4 + Glassmorphisme + palette Navy/Or
 */

import React from 'react';
import { C, Icon } from '../../utils/constants';

// ── Card ────────────────────────────────────────────────────────────
export const Card = ({ children, glass = false, className = '', style = {} }) => (
  <div
    className={`no-print ${glass ? 'card-glass' : 'card'} ${className}`}
    style={style}
  >
    {children}
  </div>
);

// ── StatCard ────────────────────────────────────────────────────────
export const StatCard = ({ label, value, icon, color = '#d4a017', sub, onClick, glass = false }) => (
  <div
    className={`no-print fade-in ${glass ? 'card-glass' : 'card'} ${onClick ? 'cursor-pointer' : ''}`}
    onClick={onClick}
    style={{ borderLeft: `4px solid ${color}` }}
  >
    {/* Orbe lumineuse décorative (glassmorphisme) */}
    <div
      style={{
        position: 'absolute', top: -20, right: -20, width: 80, height: 80,
        borderRadius: '50%', background: color, opacity: .07, filter: 'blur(20px)',
        pointerEvents: 'none'
      }}
    />
    <div style={{ position: 'relative' }}>
      <div style={{ display: 'flex', alignItems: 'center', gap: 12, marginBottom: 14 }}>
        <div
          style={{
            width: 42, height: 42, borderRadius: 12,
            background: color + '18', color,
            display: 'flex', alignItems: 'center', justifyContent: 'center',
            border: `1px solid ${color}28`,
          }}
        >
          <Icon name={icon} size={20} />
        </div>
        <span style={{
          fontSize: 11, fontWeight: 700, textTransform: 'uppercase',
          letterSpacing: '.07em', color: 'var(--color-text-light)'
        }}>
          {label}
        </span>
      </div>
      <div style={{ fontSize: 30, fontWeight: 800, color: 'var(--color-text)', letterSpacing: '-.03em' }}>
        {value}
      </div>
      {sub && (
        <div style={{ fontSize: 12, color: 'var(--color-text-light)', marginTop: 6 }}>
          {sub}
        </div>
      )}
    </div>
  </div>
);

// ── Btn ─────────────────────────────────────────────────────────────
const VARIANT_CLASS = {
  primary: 'btn-primary',
  gold:    'btn-gold',
  danger:  'btn-danger',
  success: 'btn-success',
  outline: 'btn-outline',
  ghost:   'btn-ghost',
  glass:   'btn-glass',
};

export const Btn = ({
  children, onClick, variant = 'primary', size = 'md',
  disabled = false, full = false, className = '', type = 'button', style = {},
}) => (
  <button
    type={type}
    onClick={onClick}
    disabled={disabled}
    style={{ width: full ? '100%' : 'auto', ...style }}
    className={`btn-base ${VARIANT_CLASS[variant] || 'btn-primary'} ${size === 'sm' ? 'btn-sm' : ''} ${className}`}
  >
    {children}
  </button>
);

// ── Inp (Input) ──────────────────────────────────────────────────────
export const Inp = ({
  label, value, onChange, type = 'text', placeholder = '',
  required = false, className = '', suffix = null, style = {},
}) => (
  <div style={{ marginBottom: 16, position: 'relative', ...style }} className={className}>
    {label && (
      <label style={{
        display: 'block', fontSize: 11.5, fontWeight: 700, marginBottom: 7,
        color: 'var(--color-text-mid)', textTransform: 'uppercase', letterSpacing: '.06em'
      }}>
        {label} {required && <span style={{ color: 'var(--color-danger-600)' }}>*</span>}
      </label>
    )}
    <input
      type={type}
      value={value}
      onChange={(e) => onChange(e.target.value)}
      placeholder={placeholder}
      required={required}
      className="input-base"
      style={suffix ? { paddingRight: 40 } : {}}
    />
    {suffix && (
      <div style={{
        position: 'absolute', right: 13,
        top: label ? 34 : 12,
        color: 'var(--color-text-light)'
      }}>
        {suffix}
      </div>
    )}
  </div>
);

// ── Sel (Select) ─────────────────────────────────────────────────────
export const Sel = ({ label, value, onChange, options, required = false, className = '' }) => (
  <div style={{ marginBottom: 16 }} className={className}>
    {label && (
      <label style={{
        display: 'block', fontSize: 11.5, fontWeight: 700, marginBottom: 7,
        color: 'var(--color-text-mid)', textTransform: 'uppercase', letterSpacing: '.06em'
      }}>
        {label} {required && <span style={{ color: 'var(--color-danger-600)' }}>*</span>}
      </label>
    )}
    <select
      value={value}
      onChange={(e) => onChange(e.target.value)}
      className="input-base"
    >
      {options.map((o) => (
        <option key={o.value ?? o} value={o.value ?? o}>
          {o.label ?? o}
        </option>
      ))}
    </select>
  </div>
);

// ── Tbl (Table) ───────────────────────────────────────────────────────
export const Tbl = ({ headers, rows, emptyMsg = 'Aucune donnée' }) => (
  <div className="table-container">
    <table className="table-base">
      <thead>
        <tr>
          {headers.map((h, i) => (
            <th key={i} className="th-base">{h}</th>
          ))}
        </tr>
      </thead>
      <tbody>
        {rows.length === 0 ? (
          <tr>
            <td
              colSpan={headers.length}
              style={{
                padding: '40px 16px', textAlign: 'center',
                color: 'var(--color-text-light)', fontStyle: 'italic', fontSize: 13
              }}
            >
              {emptyMsg}
            </td>
          </tr>
        ) : (
          rows.map((row, i) => (
            <tr key={i} className="tr-base">
              {row.map((cell, j) => (
                <td key={j} className="td-base">{cell}</td>
              ))}
            </tr>
          ))
        )}
      </tbody>
    </table>
  </div>
);

// ── SH (Section Header) ───────────────────────────────────────────────
export const SH = ({ title, sub }) => (
  <div className="no-print section-header fade-in">
    <h2>{title}</h2>
    {sub && <p>{sub}</p>}
  </div>
);