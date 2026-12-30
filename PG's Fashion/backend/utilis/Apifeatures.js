const allowedFields = ['category', 'brand', 'gender', 'color', 'size', 'sellingPrice', 'mrp', 'material'];

const buildFilterQuery = (query = {}) => {
    const filters = {};

    allowedFields.forEach((field) => {
        const value = query[field];
        if (value === undefined) return;

        if (Array.isArray(value)) {
            const values = value.map((item) => String(item).trim()).filter(Boolean);
            if (values.length > 0) filters[field] = { $in: values };
            return;
        }

        if (['sellingPrice', 'mrp'].includes(field) && value && typeof value === 'object') {
            const range = {};
            ['$gte', '$lte'].forEach((operator) => {
                const amount = Number(value[operator]);
                if (Number.isFinite(amount)) range[operator] = amount;
            });
            if (Object.keys(range).length > 0) filters[field] = range;
            return;
        }

        if (typeof value === 'string' && value.trim()) {
            filters[field] = value.trim();
        }
    });

    return filters;
};

const buildSearchQuery = (query = {}) => {
    const keyword = typeof query.keyword === 'string' ? query.keyword.trim() : '';
    if (!keyword) return {};

    const escapedKeyword = keyword.replace(/[.*+?^${}()|[\]\\]/g, '\\$&');
    const search = { $regex: escapedKeyword, $options: 'i' };
    return {
        $or: [
            { title: search },
            { brand: search },
            { category: search },
            { gender: search },
            { productDetails: search },
            { material: search },
        ],
    };
};

class Apifeature {
    constructor(Product_find, req_query) {
        this.Product_find = Product_find;
        this.req_query = req_query || {};
        this.filterQuery = {};
        this.searchQuery = {};
    }

    filter() {
        this.filterQuery = buildFilterQuery(this.req_query);
        if (this.Product_find) this.Product_find = this.Product_find.find(this.filterQuery);
        return this;
    }

    sort(no, no1) {
        const sortOptions = {
            price_asc: { sellingPrice: 1 },
            price_desc: { sellingPrice: -1 },
            newest: { createDate: -1 },
            rating: { ratings: -1, createDate: -1 },
        };
        const selectedSort = sortOptions[this.req_query.sort];
        if (selectedSort) {
            this.Product_find = this.Product_find.sort(selectedSort);
            return this;
        }

        if (this.req_query.low !== undefined) {
            this.Product_find = this.Product_find.sort({ sellingPrice: Number(no) < 0 ? -1 : 1 });
        } else if (this.req_query.date !== undefined) {
            this.Product_find = this.Product_find.sort({ createDate: Number(no1) < 0 ? -1 : 1 });
        }
        return this;
    }

    pagination(width) {
        if (Number(width) >= 1024) {
            const resultPerPage = 50;
            const currentPage = Math.max(1, Number(this.req_query.page) || 1);
            this.Product_find = this.Product_find
                .limit(resultPerPage)
                .skip(resultPerPage * (currentPage - 1));
        }
        return this;
    }

    search() {
        this.searchQuery = buildSearchQuery(this.req_query);
        if (this.Product_find && Object.keys(this.searchQuery).length > 0) {
            this.Product_find = this.Product_find.find(this.searchQuery);
        }
        return this;
    }

    getQuery() {
        return [this.filterQuery, this.searchQuery]
            .filter((query) => Object.keys(query).length > 0)
            .reduce((query, clause) => ({ ...query, ...clause }), {});
    }
}

Apifeature.buildFilterQuery = buildFilterQuery;
Apifeature.buildSearchQuery = buildSearchQuery;

module.exports = Apifeature;
