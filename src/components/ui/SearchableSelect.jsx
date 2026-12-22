import { useEffect, useMemo, useRef, useState } from 'react';
import { Check, ChevronDown, MapPin, Search, X } from 'lucide-react';
import { Badge, congestionVariant } from './Badge';

export function SearchableSelect({
  id,
  label,
  value,
  onChange,
  options,
  placeholder = 'Search Hyderabad locations...',
  disabledId = null,
  error = null,
}) {
  const [open, setOpen] = useState(false);
  const [query, setQuery] = useState('');
  const containerRef = useRef(null);
  const inputRef = useRef(null);

  const selectedOption = useMemo(
    () => options.find((opt) => opt.id === value) || null,
    [options, value]
  );

  const filteredOptions = useMemo(() => {
    const q = query.trim().toLowerCase();
    if (!q) return options;
    return options.filter(
      (opt) =>
        opt.name.toLowerCase().includes(q) ||
        opt.zone.toLowerCase().includes(q) ||
        opt.landmarks.toLowerCase().includes(q)
    );
  }, [options, query]);

  useEffect(() => {
    function handleOutside(e) {
      if (containerRef.current && !containerRef.current.contains(e.target)) {
        setOpen(false);
      }
    }
    document.addEventListener('mousedown', handleOutside);
    return () => document.removeEventListener('mousedown', handleOutside);
  }, []);

  useEffect(() => {
    if (open && inputRef.current) {
      inputRef.current.focus();
    }
  }, [open]);

  return (
    <div ref={containerRef} className="relative">
      <label
        htmlFor={id}
        className="mb-1.5 block text-xs font-semibold uppercase tracking-wider text-slate-300"
      >
        {label}
      </label>

      <button
        id={id}
        type="button"
        aria-haspopup="listbox"
        aria-expanded={open}
        onClick={() => setOpen((prev) => !prev)}
        className={`flex w-full items-center justify-between gap-2 rounded-xl border bg-[#060f20] px-3.5 py-2.5 text-left text-sm transition-all focus:outline-none focus:ring-2 ${
          error
            ? 'border-rose-500/70 focus:ring-rose-500/40'
            : open
            ? 'border-sky-400/70 ring-2 ring-sky-500/25'
            : 'border-slate-700/75 hover:border-slate-600 focus:ring-sky-500/40'
        }`}
      >
        <span className="flex min-w-0 items-center gap-2.5">
          <MapPin
            className={`h-4 w-4 shrink-0 ${
              selectedOption ? 'text-sky-400' : 'text-slate-500'
            }`}
          />
          {selectedOption ? (
            <span className="truncate">
              <span className="font-semibold text-white">{selectedOption.name}</span>
              <span className="ml-1.5 text-xs text-slate-400">
                {selectedOption.zone}
              </span>
            </span>
          ) : (
            <span className="text-slate-500">{placeholder}</span>
          )}
        </span>
        <ChevronDown
          className={`h-4 w-4 shrink-0 text-slate-400 transition-transform ${
            open ? 'rotate-180 text-sky-300' : ''
          }`}
        />
      </button>

      {error && (
        <p className="mt-1.5 text-xs font-medium text-rose-400" role="alert">
          {error}
        </p>
      )}

      {open && (
        <div className="absolute z-[1100] mt-2 w-full overflow-hidden rounded-2xl border border-slate-700/80 bg-[#081226] shadow-2xl shadow-slate-950/80">
          <div className="flex items-center gap-2 border-b border-slate-800 px-3 py-2.5">
            <Search className="h-4 w-4 text-slate-400" />
            <input
              ref={inputRef}
              type="text"
              value={query}
              onChange={(e) => setQuery(e.target.value)}
              placeholder="Type landmark or zone..."
              className="w-full bg-transparent text-sm text-slate-100 placeholder-slate-500 focus:outline-none"
              aria-label={`Search ${label}`}
            />
            {query && (
              <button
                type="button"
                onClick={() => setQuery('')}
                className="rounded-md p-0.5 text-slate-400 hover:bg-slate-800 hover:text-slate-200"
                aria-label="Clear search"
              >
                <X className="h-3.5 w-3.5" />
              </button>
            )}
          </div>

          <ul
            role="listbox"
            className="max-h-60 overflow-y-auto p-1.5"
            aria-label={label}
          >
            {filteredOptions.length === 0 ? (
              <li className="px-3 py-4 text-center text-xs text-slate-400">
                No matching Hyderabad location found for &ldquo;{query}&rdquo;.
              </li>
            ) : (
              filteredOptions.map((opt) => {
                const isSelected = opt.id === value;
                const isSameAsOther = opt.id === disabledId;
                return (
                  <li key={opt.id}>
                    <button
                      type="button"
                      role="option"
                      aria-selected={isSelected}
                      onClick={() => {
                        onChange(opt.id);
                        setQuery('');
                        setOpen(false);
                      }}
                      className={`flex w-full items-center justify-between gap-2 rounded-xl px-3 py-2 text-left transition-colors ${
                        isSelected
                          ? 'bg-sky-500/20 text-white'
                          : isSameAsOther
                          ? 'bg-slate-900/40 text-slate-500 hover:bg-slate-800/60'
                          : 'text-slate-200 hover:bg-slate-800/80'
                      }`}
                    >
                      <div className="min-w-0">
                        <div className="flex items-center gap-2">
                          <span className="truncate text-sm font-medium">
                            {opt.name}
                          </span>
                          {opt.primary && (
                            <span className="rounded bg-sky-500/15 px-1.5 py-0.5 text-[10px] font-semibold text-sky-300">
                              Key
                            </span>
                          )}
                        </div>
                        <p className="truncate text-[11px] text-slate-400">
                          {opt.zone} • {opt.type}
                        </p>
                      </div>
                      <div className="flex shrink-0 items-center gap-2">
                        <Badge variant={congestionVariant(opt.simulatedCongestion)}>
                          {opt.simulatedCongestion}
                        </Badge>
                        {isSelected && <Check className="h-4 w-4 text-sky-400" />}
                      </div>
                    </button>
                  </li>
                );
              })
            )}
          </ul>
        </div>
      )}
    </div>
  );
}
