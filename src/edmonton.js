const datasets = {
  addresses: "dkk9-cj3x",
  current: "q7d6-ambg",
  history: "qi6a-xuwt",
};

async function getRows(dataset, params, signal) {
  const url = new URL(`https://data.edmonton.ca/resource/${dataset}.json`);
  url.search = new URLSearchParams(params);
  const response = await fetch(url, { signal });
  if (!response.ok) throw new Error(`Edmonton Open Data returned ${response.status}`);
  return response.json();
}

function literal(value) {
  return `'${value.replaceAll("'", "''")}'`;
}

export function formatAddress({ suite, house_number, street_name }) {
  return [suite && `#${suite}`, house_number, street_name].filter(Boolean).join(" ");
}

export function searchAddresses(search, signal) {
  const [first, second, ...rest] = search.toUpperCase().split(/\s+/);
  const prefix = (column, value) => `${column} like ${literal(value + "%")}`;
  const where = second
    ? `(suite = ${literal(first)} AND ${prefix("house_number", second)} AND ${
      prefix("street_name", rest.join(" "))
    }) OR (house_number = ${literal(first)} AND ${
      prefix("street_name", [second, ...rest].join(" "))
    })`
    : ["suite", "house_number", "street_name"].map((column) => prefix(column, first)).join(" OR ");

  return getRows(datasets.addresses, {
    $select: "account_number,suite,house_number,street_name",
    $where: where,
    $limit: 5,
  }, signal);
}

export async function getProperty(accountNumber) {
  const filter = { account_number: accountNumber };
  const [addresses, current, history] = await Promise.all([
    getRows(datasets.addresses, { ...filter, $limit: 1 }),
    getRows(datasets.current, { ...filter, $limit: 1 }),
    getRows(datasets.history, { ...filter, $limit: 20, $order: "assessment_year DESC" }),
  ]);

  return { address: addresses[0] ?? current[0] ?? history[0], current: current[0], history };
}
