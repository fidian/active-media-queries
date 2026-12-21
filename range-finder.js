Fudgel.component('range-finder', {
    attr: ['query', 'decimals', 'unit'],
    template: `@media
        <span *if="invalid">({{query}}) /* {{invalid}} */</span>
        <span *if="!invalid">
            <span *if="between">
                (min-{{query}}: {{min}}{{unit}}) and (max-{{query}}: {{max}}{{unit}}) /* Actual value is within this range */
            </span>
            <span *if="!between && !exact">
                ({{query}}: {{min}}{{unit}}) and ({{query}}: {{max}}{{unit}}) /* Exact queries match a range */
            </span>
            <span *if="exact">
                ({{query}}: {{min}}{{unit}})
            </span>
        </span>`
}, class {
    constructor() {
        this.decimalsNum = 0;
        this.min = 0;
        this.max = 0;
        this.removeListeners = [];
    }

    onChange(propName) {
        if (propName !== 'query' && propName !== 'decimals' && propName !== 'unit') {
            return;
        }

        if (!this.query || this.decimals === undefined || this.unit === undefined) {
            return;
        }

        this.decimalsNum = +this.decimals;
        this.recalculate();
    }

    recalculate() {
        // Remove old listeners
        for (const removeListener of this.removeListeners) {
            removeListener();
        }

        this.removeListeners = [];
        this.invalid = false;
        this.between = false;
        this.exact = false;

        if (!this.match('min-', 0)) {
            this.invalid = `min-${this.query}: 0 failed to match`;
            return;
        }

        // Scan and find the edge for maximum using a base-10 search.
        let max = 1;
        const minSize = Math.pow(10, -this.decimalsNum);

        // Grow while it does not match
        while (
            !this.match('max-', max) &&
            max < Number.MAX_SAFE_INTEGER
        ) {
            max *= 10;
        }

        if (max >= Number.MAX_SAFE_INTEGER) {
            this.invalid = `max-${this.query} appears infinite`;
            return;
        }

        // Shrink
        let step = Math.pow(10, Math.floor(Math.log10(max)));
        const initialStep = step;

        while (step >= minSize) {
            while (this.match('max-', max - step)) {
                max -= step;
            }

            step /= 10;
        }

        // The smallest value where "max-" matches. The actual value is at
        // or below this.
        const upper = max;
        let lower = max;

        if (this.match('min-', upper)) {
            // Scan larger to find the largest value where "min-" matches.
            // Browsers can match exact queries over a range of values.
            step = initialStep;

            while (step >= minSize) {
                while (this.match('min-', lower + step)) {
                    lower += step;
                }

                step /= 10;
            }

            this.min = this.toFixed(upper);
            this.max = this.toFixed(lower);
            this.exact = this.min === this.max && this.match('', upper);
        } else {
            // The actual value is between two steps, such as an aspect
            // ratio of 16/9 with 5 decimal places.
            lower = upper - minSize;
            this.between = true;
            this.min = this.toFixed(lower);
            this.max = this.toFixed(upper);
        }

        // Finally, set up listeners. Each one changes when the value moves
        // out of the range found above, in one direction or the other.
        const notify = () => this.recalculate();

        for (const query of [this.matchQuery('min-', Math.min(lower, upper)), this.matchQuery('max-', Math.max(lower, upper))]) {
            const queryList = window.matchMedia(query);
            queryList.addEventListener('change', notify);
            this.removeListeners.push(() => queryList.removeEventListener('change', notify));
        }
    }

    match(type, value) {
        const query = this.matchQuery(type, value);
        return window.matchMedia(query).matches;
    }

    matchQuery(type, value) {
        return `(${type}${this.query}: ${this.toFixed(value)}${this.unit})`;
    }

    toFixed(value) {
        if (this.decimalsNum) {
            return value.toFixed(this.decimalsNum).replace(/\.?0+$/, '');
        }

        return `${value}`;
    }
});
