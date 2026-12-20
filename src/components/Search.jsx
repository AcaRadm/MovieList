import { useRef } from 'react';

const Search = ({ searchTerm, setSearchTerm }) => {
    const inputRef = useRef(null);

    return (
        <div className="search">
            <div>
                <img src="search.svg" alt='search' />

                <input
                    ref={inputRef}
                    type='text'
                    placeholder='Search through thousands of movies'
                    value={searchTerm}
                    onChange={(e) => setSearchTerm(e.target.value)}
                />

                {searchTerm && (
                    <button
                        type="button"
                        aria-label="Clear search"
                        className="absolute right-0 size-10 cursor-pointer rounded-full text-2xl text-light-200 hover:bg-white/10 hover:text-white focus-visible:outline-white"
                        onClick={() => {
                            setSearchTerm('');
                            inputRef.current.focus();
                        }}
                    >
                        ×
                    </button>
                )}
            </div>
        </div>
    );
};

export default Search;