import { useQueueContext } from './QueueProvider';
import {
	selectFiltered,
	selectStats,
	selectActiveCount,
	selectAverageProgress,
} from './selectors';

export function useQueue() {
	const { state, dispatch } = useQueueContext();

	return {
		tasks: state.tasks,
		filtered: selectFiltered(state),
		stats: selectStats(state.tasks),
		activeCount: selectActiveCount(state.tasks),
		avgProgress: selectAverageProgress(state.tasks),
		filter: state.filter,
		sort: state.sort,
		search: state.search,
		loading: state.loading,
		initError: state.initError,
		canUndo: state.undoStack.length > 0,

		cancel: (id: string) => dispatch({ type: 'CANCEL', id }),
		retry: (id: string) => dispatch({ type: 'RETRY', id }),
		remove: (id: string) => dispatch({ type: 'DELETE', id }),
		clearDone: () => dispatch({ type: 'CLEAR_DONE' }),
		undoClear: () => dispatch({ type: 'RESTORE_UNDO' }),
		setFilter: (filter: typeof state.filter) =>
			dispatch({ type: 'SET_FILTER', filter }),
		setSort: (sort: typeof state.sort) => dispatch({ type: 'SET_SORT', sort }),
		setSearch: (search: string) => dispatch({ type: 'SET_SEARCH', search }),
		retryInit: () => {
			dispatch({ type: 'INIT_ERROR' });
			setTimeout(() => dispatch({ type: 'INIT_START' }), 100);
		},
	};
}
