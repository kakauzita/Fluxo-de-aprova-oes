import React, { useState, useEffect, useRef } from 'react'
import { AlertTriangle, ChevronDown, Lock, Shield } from 'lucide-react'

export const MANDATORY_EXCLUSIONS = [
  'CPF Diferente de Regular na RFB',
  'Menores de 18 anos',
  'Pessoas em situação de vulnerabilidade',
  'Não perturbe CAIXA',
  'Não perturbe',
  'Óbitos registrados',
  'Segmento exclusivo e grupo familiar',
]

export const MANDATORY_EXCLUSION_SLUGS = [
  'cpf_irregular_rfb',
  'menores_18',
  'vulnerabilidade',
  'nao_perturbe_caixa',
  'nao_perturbe',
  'obitos_registrados',
  'segmento_exclusivo_familiar',
]

export const ADDITIONAL_EXCLUSIONS = [
  'PPE - Pessoa Politicamente Exposta',
  'Cadastro Desatualizado',
  'Lei de Crédito Aposentado',
  'Restrição Absoluta (Base SIRIC)',
  'SIPES - Restrições SERASA/Boa Vista',
  'CONRES',
  'SIGA - Atraso > 30 dias',
  'Renegociação - SIICO 190 ou 191',
  'Fique em Dia/Quita Fácil',
  'Benefício INSS < 180 dias',
  'Excluir Consig - Atraso > 30 dias e extrato da convenente com erro ou não paga',
]

export const getUnitLabel = (freq: string, intervalo: number) => {
  if (freq === 'diaria') return intervalo === 1 ? 'dia' : 'dias'
  if (freq === 'semanal') return intervalo === 1 ? 'semana' : 'semanas'
  if (freq === 'mensal') return intervalo === 1 ? 'mês' : 'meses'
  if (freq === 'anual') return intervalo === 1 ? 'ano' : 'anos'
  return freq
}

export interface SelectOption {
  id: string
  nome: string
  [key: string]: any
}

export function FieldError({ message }: { message?: string }) {
  if (!message) return null
  return (
    <div
      role="alert"
      style={{
        display: 'flex',
        alignItems: 'center',
        gap: 6,
        marginTop: 6,
        fontSize: 12,
        fontWeight: 600,
        color: '#dc2626',
      }}
    >
      <span aria-hidden="true" style={{ fontSize: 10, lineHeight: 1 }}>▲</span>
      <span>{message}</span>
    </div>
  )
}

interface MultiSelectProps {
  label: string
  optionalBadge?: boolean
  subtitle?: string
  placeholder: string
  options: SelectOption[]
  selected: SelectOption[]
  onChange: (newSelected: SelectOption[]) => void
  disabled?: boolean
  disabledMessage?: string
  hasError?: boolean
  errorMessage?: string
  chipVariant?: 'blue' | 'exclusion'
}

export function MultiSelectDropdown({
  label,
  optionalBadge = false,
  subtitle,
  placeholder,
  options,
  selected,
  onChange,
  disabled = false,
  disabledMessage,
  hasError = false,
  errorMessage,
  chipVariant = 'blue',
}: MultiSelectProps) {
  const [isOpen, setIsOpen] = useState(false)
  const containerRef = useRef<HTMLDivElement>(null)

  useEffect(() => {
    function handleClickOutside(event: MouseEvent) {
      if (containerRef.current && !containerRef.current.contains(event.target as Node)) {
        setIsOpen(false)
      }
    }
    if (isOpen) {
      document.addEventListener('mousedown', handleClickOutside)
    }
    return () => {
      document.removeEventListener('mousedown', handleClickOutside)
    }
  }, [isOpen])

  const allSelected = options.length > 0 && selected.length === options.length

  const handleToggleAll = () => {
    if (disabled) return
    if (allSelected) {
      onChange([])
    } else {
      onChange([...options])
    }
  }

  const handleToggleOption = (option: SelectOption) => {
    if (disabled) return
    const exists = selected.some(item => item.id === option.id)
    if (exists) {
      onChange(selected.filter(item => item.id !== option.id))
    } else {
      onChange([...selected, option])
    }
  }

  const handleRemoveChip = (id: string, e: React.MouseEvent) => {
    e.stopPropagation()
    onChange(selected.filter(item => item.id !== id))
  }

  const borderColor = hasError
    ? '#dc2626'
    : isOpen
      ? 'var(--caixa-blue)'
      : '#cbd5e1'

  const chipStyle: React.CSSProperties =
    chipVariant === 'exclusion'
      ? {
          display: 'inline-flex',
          alignItems: 'center',
          gap: 6,
          padding: '2px 8px',
          borderRadius: 4,
          border: '1px solid #fecaca',
          background: '#fef2f2',
          color: '#dc2626',
          fontSize: 12.5,
          fontWeight: 500,
          lineHeight: 1.3,
        }
      : {
          display: 'inline-flex',
          alignItems: 'center',
          gap: 6,
          padding: '2px 8px',
          borderRadius: 4,
          border: '1px solid var(--caixa-blue)',
          background: '#ffffff',
          color: 'var(--caixa-blue)',
          fontSize: 12.5,
          fontWeight: 500,
          lineHeight: 1.3,
        }

  return (
    <div className="form-group" style={{ flex: 1, position: 'relative' }} ref={containerRef}>
      <label
        className="form-label"
        style={{
          fontWeight: 700,
          fontSize: 13,
          color: hasError ? '#dc2626' : '#1e293b',
          marginBottom: 6,
          display: 'flex',
          alignItems: 'baseline',
          gap: 6,
        }}
      >
        <span style={optionalBadge ? undefined : { textTransform: 'uppercase', letterSpacing: '0.3px' }}>
          {label}
        </span>
        {optionalBadge && (
          <span style={{ fontWeight: 400, color: '#94a3b8', fontSize: 12 }}>Opcional</span>
        )}
      </label>

      <div
        role="button"
        tabIndex={disabled ? -1 : 0}
        aria-expanded={isOpen}
        aria-disabled={disabled}
        onClick={() => {
          if (!disabled) setIsOpen(!isOpen)
        }}
        onKeyDown={(e) => {
          if (!disabled && (e.key === 'Enter' || e.key === ' ')) {
            e.preventDefault()
            setIsOpen(!isOpen)
          }
        }}
        style={{
          border: isOpen || hasError ? `1.5px solid ${borderColor}` : `1px solid ${borderColor}`,
          borderRadius: 6,
          minHeight: 44,
          padding: '6px 36px 6px 10px',
          background: disabled ? '#f8fafc' : hasError ? '#fef2f2' : '#ffffff',
          cursor: disabled ? 'not-allowed' : 'pointer',
          position: 'relative',
          display: 'flex',
          flexWrap: 'wrap',
          gap: 6,
          alignItems: 'center',
          boxShadow: isOpen
            ? '0 0 0 2px rgba(0, 92, 169, 0.12)'
            : hasError
              ? '0 0 0 2px rgba(220, 38, 38, 0.1)'
              : 'none',
          transition: 'border-color 0.15s, box-shadow 0.15s',
        }}
      >
        {selected.length === 0 ? (
          <span style={{ color: '#94a3b8', fontSize: 13, userSelect: 'none' }}>
            {disabled && disabledMessage ? disabledMessage : placeholder}
          </span>
        ) : (
          selected.map(item => (
            <span key={item.id} style={chipStyle}>
              {item.nome}
              <span
                role="button"
                aria-label={`Remover ${item.nome}`}
                onClick={(e) => handleRemoveChip(item.id, e)}
                style={{
                  cursor: 'pointer',
                  display: 'inline-flex',
                  alignItems: 'center',
                  justifyContent: 'center',
                  color: chipVariant === 'exclusion' ? '#ef4444' : 'var(--caixa-blue)',
                  fontWeight: 700,
                  fontSize: 12,
                  marginLeft: 2,
                  padding: '0 2px',
                }}
                title="Remover"
              >
                ✕
              </span>
            </span>
          ))
        )}

        <ChevronDown
          size={18}
          style={{
            position: 'absolute',
            right: 12,
            top: '50%',
            transform: `translateY(-50%) ${isOpen ? 'rotate(180deg)' : ''}`,
            color: '#64748b',
            transition: 'transform 0.2s ease',
            pointerEvents: 'none',
          }}
        />
      </div>

      {hasError && errorMessage && <FieldError message={errorMessage} />}

      {subtitle && (
        <div style={{ fontSize: '11px', color: '#94a3b8', marginTop: 4 }}>
          {subtitle}
        </div>
      )}

      {isOpen && !disabled && (
        <div
          style={{
            position: 'absolute',
            top: 'calc(100% + 4px)',
            left: 0,
            right: 0,
            zIndex: 100,
            background: '#ffffff',
            border: '1px solid #cbd5e1',
            borderRadius: 6,
            boxShadow: '0 10px 25px -5px rgba(0, 0, 0, 0.1), 0 8px 10px -6px rgba(0, 0, 0, 0.05)',
            overflow: 'hidden',
          }}
        >
          <div
            onClick={handleToggleAll}
            style={{
              display: 'flex',
              alignItems: 'center',
              gap: 10,
              padding: '10px 14px',
              cursor: 'pointer',
              fontSize: 13.5,
              fontWeight: 500,
              color: '#1e293b',
              userSelect: 'none',
              background: '#ffffff',
              transition: 'background 0.1s',
            }}
            onMouseEnter={(e) => (e.currentTarget.style.backgroundColor = '#f1f5f9')}
            onMouseLeave={(e) => (e.currentTarget.style.backgroundColor = '#ffffff')}
          >
            <input
              type="checkbox"
              checked={allSelected}
              readOnly
              style={{ cursor: 'pointer', width: 16, height: 16, accentColor: 'var(--caixa-blue)', pointerEvents: 'none' }}
            />
            <span>Selecionar tudo</span>
          </div>

          <div style={{ height: 1, background: '#cbd5e1', margin: 0 }} />

          <div style={{ maxHeight: 220, overflowY: 'auto' }}>
            {options.length === 0 ? (
              <div style={{ padding: '12px 14px', fontSize: 13, color: '#94a3b8', fontStyle: 'italic' }}>
                Nenhuma opção disponível
              </div>
            ) : (
              options.map(option => {
                const isChecked = selected.some(item => item.id === option.id)
                return (
                  <div
                    key={option.id}
                    onClick={() => handleToggleOption(option)}
                    style={{
                      display: 'flex',
                      alignItems: 'center',
                      gap: 10,
                      padding: '9px 14px',
                      cursor: 'pointer',
                      fontSize: 13,
                      color: '#334155',
                      userSelect: 'none',
                      background: isChecked ? '#f8fafc' : '#ffffff',
                      transition: 'background 0.1s',
                    }}
                    onMouseEnter={(e) => (e.currentTarget.style.backgroundColor = '#f1f5f9')}
                    onMouseLeave={(e) => (e.currentTarget.style.backgroundColor = isChecked ? '#f8fafc' : '#ffffff')}
                  >
                    <input
                      type="checkbox"
                      checked={isChecked}
                      readOnly
                      style={{ cursor: 'pointer', width: 16, height: 16, accentColor: 'var(--caixa-blue)', pointerEvents: 'none' }}
                    />
                    <span>{option.nome}</span>
                  </div>
                )
              })
            )}
          </div>
        </div>
      )}
    </div>
  )
}

interface DispatchTypeSectionProps {
  recorrenciaTipo: 'pontual' | 'recorrente' | ''
  onChangeTipo: (tipo: 'pontual' | 'recorrente') => void
  recorrenciaFrequencia: string
  onChangeFrequencia: (freq: string) => void
  recorrenciaIntervalo: number
  onChangeIntervalo: (intervalo: number) => void
  hasError?: boolean
  mode?: 'jornada' | 'disparo'
}

export function DispatchTypeSection({
  recorrenciaTipo,
  onChangeTipo,
  recorrenciaFrequencia,
  onChangeFrequencia,
  recorrenciaIntervalo,
  onChangeIntervalo,
  hasError = false,
  mode = 'jornada',
}: DispatchTypeSectionProps) {
  const onceDesc =
    mode === 'disparo'
      ? 'O disparo é realizado uma única vez e a campanha encerra.'
      : 'O fluxo roda uma única vez e a campanha encerra.'
  const recurringDesc =
    mode === 'disparo'
      ? 'O disparo repete a cada ciclo, com o público configurado.'
      : 'O fluxo recomeça do início a cada ciclo, com o público atualizado.'

  return (
    <div className="setup-section" id="field-tipo-disparo">
      <h3
        style={{
          fontSize: 18,
          fontWeight: 700,
          color: 'var(--caixa-blue)',
          borderLeft: '4px solid var(--caixa-blue)',
          paddingLeft: 14,
          marginBottom: 16,
        }}
      >
        Tipo de disparo
      </h3>
      <div
        className="setup-card"
        style={{
          padding: '24px',
          background: '#fff',
          border: hasError ? '1.5px solid #dc2626' : '1px solid #e2e8f0',
          borderRadius: '8px',
        }}
      >
        <div style={{ display: 'grid', gridTemplateColumns: 'repeat(auto-fit, minmax(260px, 1fr))', gap: '16px' }}>
          <label
            style={{
              display: 'flex',
              alignItems: 'flex-start',
              gap: '12px',
              padding: '16px',
              borderRadius: '8px',
              border: recorrenciaTipo === 'pontual' ? '1.5px solid var(--caixa-blue)' : '1px solid #e2e8f0',
              background: recorrenciaTipo === 'pontual' ? '#f8fbff' : '#ffffff',
              cursor: 'pointer',
              transition: 'all 0.15s ease',
            }}
          >
            <input
              type="radio"
              name="recorrenciaTipo"
              value="pontual"
              checked={recorrenciaTipo === 'pontual'}
              onChange={() => onChangeTipo('pontual')}
              style={{
                width: '16px',
                height: '16px',
                marginTop: '2px',
                accentColor: 'var(--caixa-blue, #005ca9)',
                cursor: 'pointer',
                flexShrink: 0,
              }}
            />
            <div style={{ display: 'flex', flexDirection: 'column', gap: '4px' }}>
              <span style={{ fontSize: '14px', fontWeight: 700, color: '#1e293b' }}>Uma vez</span>
              <span style={{ fontSize: '12.5px', color: '#475569', lineHeight: 1.4 }}>{onceDesc}</span>
              <span style={{ fontSize: '11.5px', color: '#94a3b8' }}>Ex.: aviso de lançamento</span>
            </div>
          </label>

          <label
            style={{
              display: 'flex',
              alignItems: 'flex-start',
              gap: '12px',
              padding: '16px',
              borderRadius: '8px',
              border: recorrenciaTipo === 'recorrente' ? '1.5px solid var(--caixa-blue)' : '1px solid #e2e8f0',
              background: recorrenciaTipo === 'recorrente' ? '#f8fbff' : '#ffffff',
              cursor: 'pointer',
              transition: 'all 0.15s ease',
            }}
          >
            <input
              type="radio"
              name="recorrenciaTipo"
              value="recorrente"
              checked={recorrenciaTipo === 'recorrente'}
              onChange={() => onChangeTipo('recorrente')}
              style={{
                width: '16px',
                height: '16px',
                marginTop: '2px',
                accentColor: 'var(--caixa-blue, #005ca9)',
                cursor: 'pointer',
                flexShrink: 0,
              }}
            />
            <div style={{ display: 'flex', flexDirection: 'column', gap: '4px' }}>
              <span style={{ fontSize: '14px', fontWeight: 700, color: '#1e293b' }}>Repetir periodicamente</span>
              <span style={{ fontSize: '12.5px', color: '#475569', lineHeight: 1.4 }}>{recurringDesc}</span>
              <span style={{ fontSize: '11.5px', color: '#94a3b8' }}>Ex.: lembrete bimestral de atualização cadastral</span>
            </div>
          </label>
        </div>

        {hasError && (
          <div style={{ marginTop: 8 }}>
            <FieldError message="Escolha o tipo de disparo para continuar" />
          </div>
        )}

        {recorrenciaTipo === 'recorrente' && (
          <>
            <hr style={{ border: 'none', borderTop: '1px solid #f1f5f9', margin: '20px 0' }} />

            <div style={{ display: 'flex', flexDirection: 'column' }}>
              <div style={{ fontSize: '14px', fontWeight: 700, color: '#1e293b', marginBottom: '4px' }}>
                Configuração da recorrência
              </div>
              <div style={{ fontSize: '13px', color: '#64748b', marginBottom: '16px' }}>
                Configure a frequência e o período em que a campanha será enviada automaticamente.
              </div>

              <div style={{ display: 'flex', gap: '16px', alignItems: 'flex-start', flexWrap: 'wrap' }}>
                <div style={{ display: 'flex', flexDirection: 'column', gap: '6px' }}>
                  <label style={{ fontSize: '13px', fontWeight: 700, color: '#1e293b' }}>Frequência</label>
                  <select
                    className="form-select"
                    value={recorrenciaFrequencia}
                    onChange={(e) => onChangeFrequencia(e.target.value)}
                    style={{ width: '180px', padding: '8px 12px', fontSize: '13px', borderRadius: '4px', border: '1px solid #cbd5e1' }}
                  >
                    <option value="diaria">Diária</option>
                    <option value="semanal">Semanal</option>
                    <option value="mensal">Mensal</option>
                    <option value="anual">Anual</option>
                  </select>
                </div>

                <div style={{ display: 'flex', flexDirection: 'column', gap: '6px' }}>
                  <label style={{ fontSize: '13px', fontWeight: 700, color: '#1e293b' }}>Repetir a cada</label>
                  <select
                    className="form-select"
                    value={recorrenciaIntervalo}
                    onChange={(e) => onChangeIntervalo(Number(e.target.value))}
                    style={{ width: '100px', padding: '8px 12px', fontSize: '13px', borderRadius: '4px', border: '1px solid #cbd5e1' }}
                  >
                    {[1, 2, 3, 4, 5, 6, 7, 8, 9, 10, 11, 12].map(num => (
                      <option key={num} value={num}>{num}</option>
                    ))}
                  </select>
                </div>
              </div>

              <div style={{ fontSize: '12px', color: '#0284c7', marginTop: '14px' }}>
                A campanha será enviada a cada{' '}
                <strong>{recorrenciaIntervalo} {getUnitLabel(recorrenciaFrequencia, recorrenciaIntervalo)}</strong>.
              </div>
            </div>
          </>
        )}
      </div>
    </div>
  )
}

interface MandatoryExclusionsSectionProps {
  selectedExclusions: string[]
  onChangeExclusions: (exclusions: string[]) => void
  style?: React.CSSProperties
}

export function MandatoryExclusionsSection({
  selectedExclusions,
  onChangeExclusions,
  style,
}: MandatoryExclusionsSectionProps) {
  const exclusionOptions: SelectOption[] = ADDITIONAL_EXCLUSIONS.map(excl => ({
    id: excl,
    nome: excl,
  }))

  const selectedOptions: SelectOption[] = selectedExclusions.map(excl => ({
    id: excl,
    nome: excl,
  }))

  return (
    <div className="setup-section" style={style}>
      <h3
        style={{
          fontSize: 18,
          fontWeight: 700,
          color: 'var(--caixa-blue)',
          borderLeft: '4px solid var(--caixa-blue)',
          paddingLeft: 14,
          marginBottom: 16,
        }}
      >
        Exclusões obrigatórias
      </h3>
      <div className="setup-card" style={{ background: 'transparent', border: 'none', padding: 0, boxShadow: 'none' }}>
        <p style={{ fontSize: '13px', color: '#64748b', margin: '-8px 0 16px 0' }}>
          Listas de exclusão aplicadas automaticamente a todas as campanhas
        </p>

        {/* Visualização em lista (não clicável) */}
        <div
          style={{
            background: '#f8fafc',
            border: '1px solid #e2e8f0',
            borderRadius: '8px',
            marginBottom: 16,
            overflow: 'hidden',
          }}
        >
          <div
            style={{
              display: 'flex',
              alignItems: 'center',
              justifyContent: 'space-between',
              gap: 12,
              padding: '12px 16px',
              background: '#f1f5f9',
              borderBottom: '1px solid #e2e8f0',
              flexWrap: 'wrap',
            }}
          >
            <div style={{ display: 'flex', alignItems: 'center', gap: 8, fontSize: 13, fontWeight: 700, color: '#1e293b' }}>
              <Shield size={15} color="#475569" />
              <span>{MANDATORY_EXCLUSIONS.length} públicos excluídos automaticamente</span>
            </div>
            <div style={{ display: 'flex', alignItems: 'center', gap: 6, fontSize: 12, color: '#64748b', fontWeight: 500 }}>
              <Lock size={12} />
              <span>Definido pelo sistema</span>
            </div>
          </div>

          <ul
            style={{
              listStyle: 'none',
              margin: 0,
              padding: '16px 20px',
              display: 'grid',
              gridTemplateColumns: 'repeat(auto-fit, minmax(250px, 1fr))',
              gap: '10px 24px',
            }}
          >
            {MANDATORY_EXCLUSIONS.map((item) => (
              <li
                key={item}
                style={{
                  display: 'flex',
                  alignItems: 'baseline',
                  gap: 8,
                  fontSize: '13px',
                  color: '#334155',
                  fontWeight: 500,
                  cursor: 'default',
                }}
              >
                <span aria-hidden="true" style={{ color: '#94a3b8', fontWeight: 700 }}>—</span>
                <span>{item}</span>
              </li>
            ))}
          </ul>
        </div>

        {/* Banner de aviso com maior destaque visual */}
        <div
          style={{
            background: '#fffbeb',
            border: '1px solid #fde68a',
            borderLeft: '4px solid #f59e0b',
            borderRadius: '6px',
            padding: '14px 16px',
            display: 'flex',
            alignItems: 'flex-start',
            gap: 12,
            marginBottom: 24,
          }}
        >
          <AlertTriangle size={19} style={{ color: '#d97706', flexShrink: 0, marginTop: 1 }} />
          <div style={{ fontSize: '13px', color: '#78350f', lineHeight: '1.45' }}>
            <strong style={{ fontWeight: 700 }}>Precisa atingir algum desses grupos?</strong>{' '}
            Se sua campanha tiver justificativa para isso, registre a solicitação no campo observações da etapa revisar fluxo. A solicitação será avaliada antes da aprovação.
          </div>
        </div>

        {/* Lista de exclusão adicional no mesmo modelo de "Quem vai receber" */}
        <div style={{ marginTop: 20 }}>
          <MultiSelectDropdown
            label="Lista de exclusão adicional"
            optionalBadge
            placeholder="Adicionar a lista de exclusão"
            options={exclusionOptions}
            selected={selectedOptions}
            chipVariant="exclusion"
            onChange={(newSelected) => onChangeExclusions(newSelected.map(item => item.id))}
          />
        </div>
      </div>
    </div>
  )
}
