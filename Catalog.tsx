import React, { useMemo, useState, useEffect } from 'react';
import { useSearchParams, Link } from 'react-router-dom';
import { useStore } from '../context/StoreContext';
import ProductCard from '../components/ProductCard';
import { Filter, X, ChevronLeft, ChevronRight } from 'lucide-react';

const ITEMS_PER_PAGE = 12;

const FilterSection: React.FC<{ title: string; children: React.ReactNode }> = ({ title, children }) => (
    <div className="py-6 border-b border-gray-100 dark:border-gray-800 last:border-b-0">
        <h3 className="text-[11px] font-black uppercase tracking-[0.15em] text-gray-400 mb-4">{title}</h3>
        <div className="space-y-3">{children}</div>
    </div>
);

const Checkbox: React.FC<{ id: string; label: string; checked: boolean; onChange: (e: React.ChangeEvent<HTMLInputElement>) => void; }> = ({ id, label, checked, onChange }) => (
    <label htmlFor={id} className="flex items-center group cursor-pointer">
        <div className="relative flex items-center">
            <input 
                type="checkbox" 
                id={id} 
                checked={checked} 
                onChange={onChange} 
                className="peer appearance-none h-5 w-5 rounded-lg border-2 border-gray-100 dark:border-gray-700 checked:border-blue-600 checked:bg-blue-600 transition-all cursor-pointer" 
            />
            <svg className="absolute h-3 w-3 text-white opacity-0 peer-checked:opacity-100 ml-1 pointer-events-none" fill="none" viewBox="0 0 24 24" stroke="currentColor" strokeWidth="4">
                <path strokeLinecap="round" strokeLinejoin="round" d="M5 13l4 4L19 7" />
            </svg>
        </div>
        <span className="ml-3 text-[11px] font-black text-gray-500 uppercase tracking-tight group-hover:text-blue-600 transition-colors">{label}</span>
    </label>
);

const Catalog: React.FC = () => {
    const { products } = useStore();
    const [searchParams, setSearchParams] = useSearchParams();
    const [isFilterOpen, setIsFilterOpen] = useState(false);

    useEffect(() => {
        document.body.style.overflow = isFilterOpen ? 'hidden' : 'auto';
        return () => { document.body.style.overflow = 'auto'; };
    }, [isFilterOpen]);

    const filterOptions = useMemo(() => {
        const chips = new Set<string>();
        const storages = new Set<string>();
        products.forEach(p => {
            if (p.technicalSpecs?.Chip) chips.add(p.technicalSpecs.Chip);
            if (p.storage) storages.add(p.storage);
        });
        const sortedStorages = Array.from(storages).sort((a, b) => {
            const numA = parseInt(a);
            const numB = parseInt(b);
            if (!isNaN(numA) && !isNaN(numB)) return numA - numB;
            return a.localeCompare(b);
        });
        return { chips: Array.from(chips).sort(), storages: sortedStorages };
    }, [products]);

    const categoryFilter = searchParams.get('category');
    const searchTerm = searchParams.get('q') || '';
    const sortOrder = searchParams.get('sort') || 'sales-desc';
    const selectedChips = searchParams.getAll('chip');
    const selectedStorages = searchParams.getAll('storage');
    const selectedConditions = searchParams.getAll('condition');
    const currentPage = parseInt(searchParams.get('page') || '1', 10);
    const activeFilterCount = selectedChips.length + selectedStorages.length + selectedConditions.length;

    const filteredAndSortedProducts = useMemo(() => {
        let filtered = [...products];
        if (categoryFilter) filtered = filtered.filter(p => p.category === categoryFilter);
        if (searchTerm) filtered = filtered.filter(p => p.name.toLowerCase().includes(searchTerm.toLowerCase()));
        if (selectedConditions.length > 0) filtered = filtered.filter(p => selectedConditions.includes(p.condition));
        if (selectedChips.length > 0) filtered = filtered.filter(p => p.technicalSpecs?.Chip && selectedChips.includes(p.technicalSpecs.Chip));
        if (selectedStorages.length > 0) filtered = filtered.filter(p => selectedStorages.includes(p.storage));

        switch (sortOrder) {
            case 'price-asc': filtered.sort((a, b) => (a.promoPrice || a.price) - (b.promoPrice || b.price)); break;
            case 'price-desc': filtered.sort((a, b) => (b.promoPrice || b.price) - (a.promoPrice || a.price)); break;
            case 'name-asc': filtered.sort((a, b) => a.name.localeCompare(b.name)); break;
            case 'name-za': filtered.sort((a, b) => b.name.localeCompare(a.name)); break;
            case 'sales-desc': filtered.sort((a, b) => (b.salesCount || 0) - (a.salesCount || 0)); break;
        }
        return filtered;
    }, [products, searchTerm, sortOrder, categoryFilter, selectedChips, selectedStorages, selectedConditions]);

    const totalPages = Math.ceil(filteredAndSortedProducts.length / ITEMS_PER_PAGE);
    const startIndex = (currentPage - 1) * ITEMS_PER_PAGE;
    const paginatedProducts = filteredAndSortedProducts.slice(startIndex, startIndex + ITEMS_PER_PAGE);

    const updateSearchParams = (key: string, value: string | string[], resetPage: boolean = true) => {
        const newSearchParams = new URLSearchParams(searchParams);
        newSearchParams.delete(key);
        if (Array.isArray(value)) value.forEach(v => newSearchParams.append(key, v));
        else if (value) newSearchParams.set(key, value);
        if (resetPage) newSearchParams.delete('page');
        setSearchParams(newSearchParams, { replace: true });
    };

    const handleCheckboxChange = (key: string, value: string, currentValues: string[]) => {
        const newValues = currentValues.includes(value) ? currentValues.filter(v => v !== value) : [...currentValues, value];
        updateSearchParams(key, newValues);
    };

    const handlePageChange = (newPage: number) => {
        if (newPage < 1 || newPage > totalPages) return;
        updateSearchParams('page', newPage.toString(), false);
    };
    
    const clearCategoryFilter = () => {
        const newParams = new URLSearchParams(searchParams);
        newParams.delete('category');
        setSearchParams(newParams);
    }
    
    const clearAllFilters = () => {
        const newParams = new URLSearchParams(searchParams);
        newParams.delete('condition');
        newParams.delete('chip');
        newParams.delete('storage');
        setSearchParams(newParams);
    };

    const renderFilters = () => (
        <div className="space-y-2">
            <FilterSection title="Condição">
                <Checkbox id="cond-novo" label="Novo" checked={selectedConditions.includes('Novo')} onChange={() => handleCheckboxChange('condition', 'Novo', selectedConditions)} />
                <Checkbox id="cond-seminovo" label="Seminovo" checked={selectedConditions.includes('Seminovo')} onChange={() => handleCheckboxChange('condition', 'Seminovo', selectedConditions)} />
            </FilterSection>
            <FilterSection title="Processador">
                {filterOptions.chips.map(chip => <Checkbox key={chip} id={`chip-${chip}`} label={chip} checked={selectedChips.includes(chip)} onChange={() => handleCheckboxChange('chip', chip, selectedChips)} />)}
            </FilterSection>
            <FilterSection title="Armazenamento">
                {filterOptions.storages.map(storage => <Checkbox key={storage} id={`storage-${storage}`} label={storage} checked={selectedStorages.includes(storage)} onChange={() => handleCheckboxChange('storage', storage, selectedStorages)} />)}
            </FilterSection>
        </div>
    );

    return (
        <div className="bg-[#fbfbfd] dark:bg-gray-950 min-h-screen">
            <div className="container mx-auto px-4 py-16">
                {/* Header Estilo Apple */}
                <div className="max-w-4xl mb-16">
                    <h1 className="text-5xl font-black text-gray-900 dark:text-white mb-4 tracking-tighter uppercase italic">
                        {categoryFilter ? `${categoryFilter}s` : 'Catálogo'}
                    </h1>
                    <div className="flex items-center gap-4">
                        <p className="text-gray-400 font-bold uppercase text-[11px] tracking-[0.2em]">Alta Performance Iphone Store</p>
                        {categoryFilter && (
                            <button onClick={clearCategoryFilter} className="text-blue-600 font-black text-[10px] uppercase border-b border-blue-600/20 hover:border-blue-600 transition-all">
                                Remover Filtro
                            </button>
                        )}
                    </div>
                </div>
                
                <div className="grid grid-cols-1 lg:grid-cols-4 gap-12">
                    {/* Sidebar Desktop Minimalista */}
                    <aside className="hidden lg:block bg-white dark:bg-gray-900 p-8 rounded-[32px] border border-gray-50 dark:border-gray-800 h-fit sticky top-28 shadow-sm">
                         {renderFilters()}
                    </aside>
                    
                    <main className="lg:col-span-3 space-y-8">
                        {/* Toolbar de busca e filtros */}
                        <div className="flex flex-col md:flex-row gap-4">
                            <input
                                type="text"
                                placeholder="PROCURAR NA Iphone Store..."
                                value={searchTerm}
                                onChange={(e) => updateSearchParams('q', e.target.value)}
                                className="flex-grow bg-white dark:bg-gray-900 px-6 py-4 rounded-2xl border border-gray-100 dark:border-gray-800 text-[11px] font-black uppercase tracking-widest outline-none focus:ring-2 focus:ring-blue-600/10 transition-all"
                            />
                            <div className="flex gap-4">
                                <select 
                                    value={sortOrder} 
                                    onChange={e => updateSearchParams('sort', e.target.value)}
                                    className="bg-white dark:bg-gray-900 px-6 py-4 rounded-2xl border border-gray-100 dark:border-gray-800 text-[11px] font-black uppercase tracking-widest outline-none cursor-pointer"
                                >
                                    <option value="sales-desc">RELEVÂNCIA</option>
                                    <option value="price-asc">MENOR PREÇO</option>
                                    <option value="price-desc">MAIOR PREÇO</option>
                                </select>
                                <button 
                                    onClick={() => setIsFilterOpen(true)}
                                    className="lg:hidden flex items-center justify-center gap-2 px-6 py-4 bg-gray-900 text-white rounded-2xl font-black text-[11px] uppercase tracking-widest"
                                >
                                    <Filter size={14} /> {activeFilterCount > 0 ? `(${activeFilterCount})` : 'FILTROS'}
                                </button>
                            </div>
                        </div>

                        {/* Grid de Produtos */}
                        {paginatedProducts.length > 0 ? (
                            <>
                                <div className="grid grid-cols-2 xl:grid-cols-3 gap-6 sm:gap-10">
                                    {paginatedProducts.map(product => (
                                        <ProductCard key={product.id} product={product} />
                                    ))}
                                </div>
                                
                                {/* Paginação Estilo Apple */}
                                {totalPages > 1 && (
                                    <div className="mt-16 flex justify-center items-center gap-6">
                                        <button
                                            onClick={() => handlePageChange(currentPage - 1)}
                                            disabled={currentPage === 1}
                                            className="w-12 h-12 flex items-center justify-center bg-white dark:bg-gray-900 rounded-full border border-gray-100 dark:border-gray-800 disabled:opacity-20 shadow-sm transition-all active:scale-90"
                                        >
                                            <ChevronLeft size={20} />
                                        </button>
                                        <span className="text-[11px] font-black text-gray-400 uppercase tracking-widest">
                                            {currentPage} <span className="mx-2 opacity-30">/</span> {totalPages}
                                        </span>
                                        <button
                                            onClick={() => handlePageChange(currentPage + 1)}
                                            disabled={currentPage >= totalPages}
                                            className="w-12 h-12 flex items-center justify-center bg-white dark:bg-gray-900 rounded-full border border-gray-100 dark:border-gray-800 disabled:opacity-20 shadow-sm transition-all active:scale-90"
                                        >
                                            <ChevronRight size={20} />
                                        </button>
                                    </div>
                                )}
                            </>
                        ) : (
                            <div className="py-32 text-center bg-white dark:bg-gray-900 rounded-[40px] border border-gray-50 dark:border-gray-800">
                                <p className="font-black text-[11px] text-gray-400 uppercase tracking-[0.3em]">Nenhum item encontrado</p>
                            </div>
                        )}
                    </main>
                </div>
            </div>

            {/* Modal Mobile - Mantendo sua funcionalidade de botão Limpar/Ver */}
            <div className={`fixed inset-0 z-[100] lg:hidden transition-all duration-500 ${isFilterOpen ? 'opacity-100' : 'opacity-0 pointer-events-none'}`}>
                <div className="absolute inset-0 bg-white dark:bg-gray-950 flex flex-col p-8">
                    <div className="flex justify-between items-center mb-10">
                        <h2 className="text-2xl font-black uppercase italic tracking-tighter">Filtros</h2>
                        <button onClick={() => setIsFilterOpen(false)} className="w-10 h-10 flex items-center justify-center bg-gray-50 dark:bg-gray-900 rounded-full">
                            <X size={20} />
                        </button>
                    </div>
                    <div className="flex-grow overflow-y-auto">
                        {renderFilters()}
                    </div>
                    <div className="pt-8 grid grid-cols-2 gap-4">
                        <button onClick={clearAllFilters} className="py-5 text-[11px] font-black uppercase tracking-widest text-red-500 border border-red-100 rounded-2xl">
                            Limpar
                        </button>
                        <button onClick={() => setIsFilterOpen(false)} className="py-5 bg-blue-600 text-white rounded-2xl font-black text-[11px] uppercase tracking-widest shadow-xl shadow-blue-200">
                            Resultados
                        </button>
                    </div>
                </div>
            </div>
        </div>
    );
};

export default Catalog;