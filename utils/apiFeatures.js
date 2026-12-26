// one place for every thing we can do with the query string
class ApiFeatures {
  constructor(query, queryString) {
    this.query = query;
    this.queryString = queryString;
  }

  // ?price=450  ?price[gte]=100  ?category=accessories
  filter() {
    const reservedKeys = ["page", "limit", "sort", "fields", "search"];
    const filters = { ...this.queryString };

    reservedKeys.forEach((key) => delete filters[key]);

    let filtersAsText = JSON.stringify(filters);
    filtersAsText = filtersAsText.replace(/\b(gt|gte|lt|lte)\b/g, (operator) => `$${operator}`);

    this.query = this.query.find(JSON.parse(filtersAsText));
    return this;
  }

  // ?search=mouse  -> looks in the name and the description
  search() {
    if (this.queryString.search) {
      const term = this.queryString.search;
      this.query = this.query.find({
        $or: [{ name: { $regex: term, $options: "i" } }, { description: { $regex: term, $options: "i" } }],
      });
    }

    return this;
  }

  // ?sort=-price,createdAt
  sort() {
    if (this.queryString.sort) {
      this.query = this.query.sort(this.queryString.sort.split(",").join(" "));
    } else {
      this.query = this.query.sort("-createdAt");
    }

    return this;
  }

  // ?fields=name,price  -> when we pick fields, everything else is out anyway
  limitFields() {
    if (this.queryString.fields) {
      this.query = this.query.select(this.queryString.fields.split(",").join(" "));
    } else {
      this.query = this.query.select("-isDeleted -__v");
    }

    return this;
  }

  // ?page=2&limit=5
  paginate() {
    const page = Number(this.queryString.page) || 1;
    const limit = Number(this.queryString.limit) || 20;
    const skip = (page - 1) * limit;

    this.query = this.query.skip(skip).limit(limit);
    return this;
  }
}

module.exports = ApiFeatures;
