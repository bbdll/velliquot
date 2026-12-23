export const CATEGORY_IDS = [
  'length',
  'mass',
  'temperature',
  'area',
  'volume',
  'cooking',
  'speed',
  'time',
  'pressure',
  'energy',
  'power',
  'data',
  'angle',
  'fuel',
  'currency',
];

export const CATEGORY_LABELS = {
  length: 'Length',
  mass: 'Mass',
  temperature: 'Temperature',
  area: 'Area',
  volume: 'Volume',
  cooking: 'Cooking',
  speed: 'Speed',
  time: 'Time',
  pressure: 'Pressure',
  energy: 'Energy',
  power: 'Power',
  data: 'Data',
  angle: 'Angle',
  fuel: 'Fuel economy',
  currency: 'Currency',
};

export const CATEGORY_NOTES = {
  cooking: 'Volume to volume. Grams depend on the ingredient, so weight is not converted here.',
  speed: 'Mach is 340.29 m/s at sea level.',
  currency: 'Manual rates, not live',
};

export const CUSTOM_BLOCKED = new Set(['temperature', 'fuel', 'currency']);

export const DEFAULT_RATES = {
  base: 'USD',
  example: true,
  rates: {
    USD: 1,
    EUR: 0.92,
    GBP: 0.79,
    JPY: 157.2,
    TRY: 35.1,
    CAD: 1.36,
    AUD: 1.52,
    CHF: 0.88,
  },
};

const U = (id, name, symbol, category, factor, aliases, extra = {}) => ({
  id,
  name,
  symbol,
  category,
  factor,
  aliases,
  ...extra,
});

export const BUILTIN_UNITS = [
  U('km', 'Kilometer', 'km', 'length', 1000, ['km', 'kilometer', 'kilometers', 'kilometre', 'kilometres']),
  U('m', 'Meter', 'm', 'length', 1, ['m', 'meter', 'meters', 'metre', 'metres']),
  U('cm', 'Centimeter', 'cm', 'length', 0.01, ['cm', 'centimeter', 'centimeters', 'centimetre', 'centimetres']),
  U('mm', 'Millimeter', 'mm', 'length', 0.001, ['mm', 'millimeter', 'millimeters', 'millimetre', 'millimetres']),
  U('um', 'Micrometer', 'µm', 'length', 1e-6, ['µm', 'um', 'μm', 'micrometer', 'micrometers', 'micron', 'microns']),
  U('nm', 'Nanometer', 'nm', 'length', 1e-9, ['nm', 'nanometer', 'nanometers', 'nanometre', 'nanometres']),
  U('in', 'Inch', 'in', 'length', 0.0254, ['in', 'inch', 'inches', '"']),
  U('ft', 'Foot', 'ft', 'length', 0.3048, ['ft', 'foot', 'feet', "'"]),
  U('yd', 'Yard', 'yd', 'length', 0.9144, ['yd', 'yard', 'yards']),
  U('mi', 'Mile', 'mi', 'length', 1609.344, ['mi', 'mile', 'miles']),
  U('nmi', 'Nautical mile', 'nmi', 'length', 1852, ['nmi', 'nautical mile', 'nautical miles']),
  U('mil', 'Mil', 'mil', 'length', 0.0000254, ['mil', 'mils', 'thou', 'thousandth', 'thousandths']),
  U('fathom', 'Fathom', 'ftm', 'length', 1.8288, ['ftm', 'fathom', 'fathoms']),
  U('furlong', 'Furlong', 'fur', 'length', 201.168, ['fur', 'furlong', 'furlongs']),
  U('au', 'Astronomical unit', 'AU', 'length', 149597870700, ['AU', 'au', 'astronomical unit', 'astronomical units']),
  U('ly', 'Light-year', 'ly', 'length', 9460730472580800, ['ly', 'light-year', 'light-years', 'lightyear', 'lightyears', 'light year', 'light years']),

  U('t', 'Tonne', 't', 'mass', 1000, ['t', 'tonne', 'tonnes', 'metric ton', 'metric tons']),
  U('kg', 'Kilogram', 'kg', 'mass', 1, ['kg', 'kilogram', 'kilograms']),
  U('g', 'Gram', 'g', 'mass', 0.001, ['g', 'gram', 'grams']),
  U('mg', 'Milligram', 'mg', 'mass', 1e-6, ['mg', 'milligram', 'milligrams']),
  U('ug', 'Microgram', 'µg', 'mass', 1e-9, ['µg', 'ug', 'μg', 'microgram', 'micrograms']),
  U('lb', 'Pound', 'lb', 'mass', 0.45359237, ['lb', 'lbs', 'pound', 'pounds']),
  U('oz', 'Ounce', 'oz', 'mass', 0.028349523125, ['oz', 'ounce', 'ounces']),
  U('st', 'Stone', 'st', 'mass', 6.35029318, ['st', 'stone', 'stones']),
  U('uston', 'US ton', 'US ton', 'mass', 907.18474, ['US ton', 'US tons', 'short ton', 'short tons', 'ton', 'tons']),
  U('ukton', 'UK ton', 'UK ton', 'mass', 1016.0469088, ['UK ton', 'UK tons', 'long ton', 'long tons', 'imperial ton', 'imperial tons']),
  U('ct', 'Carat', 'ct', 'mass', 0.0002, ['ct', 'carat', 'carats']),
  U('gr', 'Grain', 'gr', 'mass', 0.00006479891, ['gr', 'grain', 'grains']),

  U('C', 'Celsius', '°C', 'temperature', 1, ['°C', '°c', 'C', 'c', 'celsius', 'degC', 'degc', 'degree celsius', 'degrees celsius'], { affine: 'C' }),
  U('F', 'Fahrenheit', '°F', 'temperature', 1, ['°F', '°f', 'F', 'f', 'fahrenheit', 'degF', 'degf', 'degree fahrenheit', 'degrees fahrenheit'], { affine: 'F' }),
  U('K', 'Kelvin', 'K', 'temperature', 1, ['K', 'k', 'kelvin', 'kelvins'], { affine: 'K' }),
  U('R', 'Rankine', '°R', 'temperature', 1, ['°R', 'R', 'rankine', 'degR', 'degree rankine', 'degrees rankine'], { affine: 'R' }),

  U('km2', 'Square kilometer', 'km²', 'area', 1e6, ['km²', 'km2', 'sq km', 'square kilometer', 'square kilometers', 'square kilometre', 'square kilometres']),
  U('ha', 'Hectare', 'ha', 'area', 10000, ['ha', 'hectare', 'hectares']),
  U('m2', 'Square meter', 'm²', 'area', 1, ['m²', 'm2', 'sq m', 'square meter', 'square meters', 'square metre', 'square metres']),
  U('cm2', 'Square centimeter', 'cm²', 'area', 1e-4, ['cm²', 'cm2', 'sq cm', 'square centimeter', 'square centimeters']),
  U('mm2', 'Square millimeter', 'mm²', 'area', 1e-6, ['mm²', 'mm2', 'sq mm', 'square millimeter', 'square millimeters']),
  U('mi2', 'Square mile', 'mi²', 'area', 2589988.110336, ['mi²', 'mi2', 'sq mi', 'square mile', 'square miles']),
  U('acre', 'Acre', 'acre', 'area', 4046.8564224, ['acre', 'acres']),
  U('yd2', 'Square yard', 'yd²', 'area', 0.83612736, ['yd²', 'yd2', 'sq yd', 'square yard', 'square yards']),
  U('ft2', 'Square foot', 'ft²', 'area', 0.09290304, ['ft²', 'ft2', 'sq ft', 'square foot', 'square feet']),
  U('in2', 'Square inch', 'in²', 'area', 0.00064516, ['in²', 'in2', 'sq in', 'square inch', 'square inches']),

  U('m3', 'Cubic meter', 'm³', 'volume', 1000, ['m³', 'm3', 'cubic meter', 'cubic meters', 'cubic metre', 'cubic metres']),
  U('L', 'Litre', 'L', 'volume', 1, ['L', 'l', 'liter', 'liters', 'litre', 'litres']),
  U('ml', 'Millilitre', 'ml', 'volume', 0.001, ['ml', 'mL', 'milliliter', 'milliliters', 'millilitre', 'millilitres']),
  U('cm3', 'Cubic centimeter', 'cm³', 'volume', 0.001, ['cm³', 'cm3', 'cc', 'cubic centimeter', 'cubic centimeters']),
  U('gal', 'US gallon', 'gal', 'volume', 3.785411784, ['gal', 'gallon', 'gallons', 'US gal', 'US gallon', 'US gallons']),
  U('qt', 'US quart', 'qt', 'volume', 0.946352946, ['qt', 'quart', 'quarts', 'US quart', 'US quarts']),
  U('pt', 'US pint', 'pt', 'volume', 0.473176473, ['pt', 'pint', 'pints', 'US pint', 'US pints']),
  U('cup', 'US cup', 'cup', 'volume', 0.2365882365, ['cup', 'cups', 'US cup', 'US cups']),
  U('floz', 'US fluid ounce', 'fl oz', 'volume', 0.0295735295625, ['fl oz', 'floz', 'fl. oz.', 'fluid ounce', 'fluid ounces', 'US fl oz', 'US fluid ounce', 'US fluid ounces']),
  U('tbsp', 'US tablespoon', 'tbsp', 'volume', 0.01478676478125, ['tbsp', 'tablespoon', 'tablespoons', 'US tablespoon', 'US tablespoons']),
  U('tsp', 'US teaspoon', 'tsp', 'volume', 0.00492892159375, ['tsp', 'teaspoon', 'teaspoons', 'US teaspoon', 'US teaspoons']),
  U('impgal', 'Imperial gallon', 'imp gal', 'volume', 4.54609, ['imp gal', 'imperial gallon', 'imperial gallons', 'UK gallon', 'UK gallons']),
  U('impqt', 'Imperial quart', 'imp qt', 'volume', 1.1365225, ['imp qt', 'imperial quart', 'imperial quarts']),
  U('imppt', 'Imperial pint', 'imp pt', 'volume', 0.56826125, ['imp pt', 'imperial pint', 'imperial pints']),
  U('impcup', 'Imperial cup', 'imp cup', 'volume', 0.284130625, ['imp cup', 'imperial cup', 'imperial cups']),
  U('impfloz', 'Imperial fluid ounce', 'imp fl oz', 'volume', 0.0284130625, ['imp fl oz', 'imperial fluid ounce', 'imperial fluid ounces', 'imperial fl oz']),
  U('imptbsp', 'Imperial tablespoon', 'imp tbsp', 'volume', 0.0177581640625, ['imp tbsp', 'imperial tablespoon', 'imperial tablespoons']),
  U('imptsp', 'Imperial teaspoon', 'imp tsp', 'volume', 0.005919388020833, ['imp tsp', 'imperial teaspoon', 'imperial teaspoons']),
  U('ft3', 'Cubic foot', 'ft³', 'volume', 28.316846592, ['ft³', 'ft3', 'cu ft', 'cubic foot', 'cubic feet']),
  U('in3', 'Cubic inch', 'in³', 'volume', 0.016387064, ['in³', 'in3', 'cu in', 'cubic inch', 'cubic inches']),

  U('cook-ml', 'Millilitre', 'ml', 'cooking', 1, ['ml', 'mL', 'milliliter', 'milliliters', 'millilitre', 'millilitres']),
  U('cook-L', 'Litre', 'L', 'cooking', 1000, ['L', 'l', 'liter', 'liters', 'litre', 'litres']),
  U('cook-tsp', 'US teaspoon', 'tsp', 'cooking', 4.92892159375, ['tsp', 'teaspoon', 'teaspoons', 'US teaspoon', 'US teaspoons']),
  U('cook-tbsp', 'US tablespoon', 'tbsp', 'cooking', 14.78676478125, ['tbsp', 'tablespoon', 'tablespoons', 'US tablespoon', 'US tablespoons']),
  U('cook-floz', 'US fluid ounce', 'fl oz', 'cooking', 29.5735295625, ['fl oz', 'floz', 'fluid ounce', 'fluid ounces', 'US fluid ounce', 'US fluid ounces']),
  U('cook-cup', 'US cup', 'cup', 'cooking', 236.5882365, ['cup', 'cups', 'US cup', 'US cups']),
  U('cook-pt', 'US pint', 'pt', 'cooking', 473.176473, ['pt', 'pint', 'pints', 'US pint', 'US pints']),
  U('cook-qt', 'US quart', 'qt', 'cooking', 946.352946, ['qt', 'quart', 'quarts', 'US quart', 'US quarts']),
  U('cook-gal', 'US gallon', 'gal', 'cooking', 3785.411784, ['gal', 'gallon', 'gallons', 'US gallon', 'US gallons']),
  U('cook-mtsp', 'Metric teaspoon', 'metric tsp', 'cooking', 5, ['metric tsp', 'metric teaspoon', 'metric teaspoons']),
  U('cook-mtbsp', 'Metric tablespoon', 'metric tbsp', 'cooking', 15, ['metric tbsp', 'metric tablespoon', 'metric tablespoons']),
  U('cook-mcup', 'Metric cup', 'metric cup', 'cooking', 250, ['metric cup', 'metric cups']),
  U('cook-imptsp', 'Imperial teaspoon', 'imp tsp', 'cooking', 5.919388020833, ['imp tsp', 'imperial teaspoon', 'imperial teaspoons']),
  U('cook-imptbsp', 'Imperial tablespoon', 'imp tbsp', 'cooking', 17.7581640625, ['imp tbsp', 'imperial tablespoon', 'imperial tablespoons']),
  U('cook-impfloz', 'Imperial fluid ounce', 'imp fl oz', 'cooking', 28.4130625, ['imp fl oz', 'imperial fluid ounce', 'imperial fluid ounces']),
  U('cook-impcup', 'Imperial cup', 'imp cup', 'cooking', 284.130625, ['imp cup', 'imperial cup', 'imperial cups']),
  U('cook-imppt', 'Imperial pint', 'imp pt', 'cooking', 568.26125, ['imp pt', 'imperial pint', 'imperial pints']),

  U('mps', 'Meter per second', 'm/s', 'speed', 1, ['m/s', 'mps', 'meter per second', 'meters per second', 'metre per second', 'metres per second']),
  U('kmh', 'Kilometer per hour', 'km/h', 'speed', 1 / 3.6, ['km/h', 'kmh', 'kph', 'kilometer per hour', 'kilometers per hour', 'kilometre per hour']),
  U('mph', 'Mile per hour', 'mph', 'speed', 0.44704, ['mph', 'mile per hour', 'miles per hour']),
  U('fts', 'Foot per second', 'ft/s', 'speed', 0.3048, ['ft/s', 'fps', 'foot per second', 'feet per second']),
  U('kn', 'Knot', 'kn', 'speed', 1852 / 3600, ['kn', 'kt', 'knot', 'knots']),
  U('mach', 'Mach', 'Mach', 'speed', 340.29, ['Mach', 'mach', 'Ma'], { note: 'at sea level' }),

  U('ns', 'Nanosecond', 'ns', 'time', 1e-9, ['ns', 'nanosecond', 'nanoseconds']),
  U('us', 'Microsecond', 'µs', 'time', 1e-6, ['µs', 'us', 'μs', 'microsecond', 'microseconds']),
  U('ms', 'Millisecond', 'ms', 'time', 0.001, ['ms', 'millisecond', 'milliseconds']),
  U('s', 'Second', 's', 'time', 1, ['s', 'sec', 'secs', 'second', 'seconds']),
  U('min', 'Minute', 'min', 'time', 60, ['min', 'mins', 'minute', 'minutes']),
  U('h', 'Hour', 'h', 'time', 3600, ['h', 'hr', 'hrs', 'hour', 'hours']),
  U('d', 'Day', 'd', 'time', 86400, ['d', 'day', 'days']),
  U('wk', 'Week', 'wk', 'time', 604800, ['wk', 'week', 'weeks']),
  U('fn', 'Fortnight', 'fn', 'time', 1209600, ['fn', 'fortnight', 'fortnights']),
  U('mo', 'Month', 'mo', 'time', 2629746, ['mo', 'month', 'months']),
  U('yr', 'Year', 'yr', 'time', 31556952, ['yr', 'year', 'years', 'a']),

  U('Pa', 'Pascal', 'Pa', 'pressure', 1, ['Pa', 'pa', 'pascal', 'pascals']),
  U('hPa', 'Hectopascal', 'hPa', 'pressure', 100, ['hPa', 'hpa', 'hectopascal', 'hectopascals']),
  U('kPa', 'Kilopascal', 'kPa', 'pressure', 1000, ['kPa', 'kpa', 'kilopascal', 'kilopascals']),
  U('MPa', 'Megapascal', 'MPa', 'pressure', 1e6, ['MPa', 'megapascal', 'megapascals']),
  U('bar', 'Bar', 'bar', 'pressure', 1e5, ['bar', 'bars']),
  U('mbar', 'Millibar', 'mbar', 'pressure', 100, ['mbar', 'millibar', 'millibars']),
  U('atm', 'Atmosphere', 'atm', 'pressure', 101325, ['atm', 'atmosphere', 'atmospheres']),
  U('psi', 'Pound per square inch', 'psi', 'pressure', 6894.757293168, ['psi', 'pound per square inch', 'pounds per square inch']),
  U('torr', 'Torr', 'torr', 'pressure', 101325 / 760, ['torr']),
  U('mmHg', 'Millimeter of mercury', 'mmHg', 'pressure', 133.322387415, ['mmHg', 'mmhg', 'millimeter of mercury', 'millimeters of mercury']),
  U('inHg', 'Inch of mercury', 'inHg', 'pressure', 3386.389, ['inHg', 'inhg', 'inch of mercury', 'inches of mercury']),

  U('J', 'Joule', 'J', 'energy', 1, ['J', 'joule', 'joules']),
  U('kJ', 'Kilojoule', 'kJ', 'energy', 1000, ['kJ', 'kj', 'kilojoule', 'kilojoules']),
  U('MJ', 'Megajoule', 'MJ', 'energy', 1e6, ['MJ', 'megajoule', 'megajoules']),
  U('cal', 'Calorie', 'cal', 'energy', 4.184, ['cal', 'calorie', 'calories', 'thermochemical calorie']),
  U('kcal', 'Kilocalorie', 'kcal', 'energy', 4184, ['kcal', 'kilocalorie', 'kilocalories', 'Cal', 'food calorie']),
  U('Wh', 'Watt-hour', 'Wh', 'energy', 3600, ['Wh', 'watt-hour', 'watt-hours', 'watt hour', 'watt hours']),
  U('kWh', 'Kilowatt-hour', 'kWh', 'energy', 3.6e6, ['kWh', 'kwh', 'kilowatt-hour', 'kilowatt-hours', 'kilowatt hour']),
  U('BTU', 'BTU', 'BTU', 'energy', 1055.05585262, ['BTU', 'btu', 'Btu', 'british thermal unit', 'british thermal units']),
  U('ftlbf', 'Foot-pound', 'ft·lbf', 'energy', 1.3558179483314004, ['ft·lbf', 'ft-lbf', 'ft lbf', 'ftlbf', 'foot-pound', 'foot-pounds', 'foot pound']),
  U('eV', 'Electronvolt', 'eV', 'energy', 1.602176634e-19, ['eV', 'ev', 'electronvolt', 'electronvolts', 'electron volt']),

  U('W', 'Watt', 'W', 'power', 1, ['W', 'watt', 'watts']),
  U('kW', 'Kilowatt', 'kW', 'power', 1000, ['kW', 'kw', 'kilowatt', 'kilowatts']),
  U('MW', 'Megawatt', 'MW', 'power', 1e6, ['MW', 'megawatt', 'megawatts']),
  U('hp', 'Horsepower', 'hp', 'power', 745.69987158227022, ['hp', 'horsepower', 'mechanical horsepower']),
  U('PS', 'Metric horsepower', 'PS', 'power', 735.49875, ['PS', 'metric horsepower', 'cv', 'pk']),
  U('BTUh', 'BTU per hour', 'BTU/h', 'power', 0.29307107017, ['BTU/h', 'btu/h', 'BTUh', 'BTU per hour']),
  U('ftlbfs', 'Foot-pound per second', 'ft·lbf/s', 'power', 1.3558179483314004, ['ft·lbf/s', 'ft-lbf/s', 'ftlbf/s', 'foot-pound per second']),

  U('bit', 'Bit', 'bit', 'data', 0.125, ['bit', 'bits']),
  U('B', 'Byte', 'B', 'data', 1, ['B', 'byte', 'bytes']),
  U('kB', 'Kilobyte', 'kB', 'data', 1e3, ['kB', 'KB', 'kilobyte', 'kilobytes'], { group: 'si' }),
  U('MB', 'Megabyte', 'MB', 'data', 1e6, ['MB', 'megabyte', 'megabytes'], { group: 'si' }),
  U('GB', 'Gigabyte', 'GB', 'data', 1e9, ['GB', 'gigabyte', 'gigabytes'], { group: 'si' }),
  U('TB', 'Terabyte', 'TB', 'data', 1e12, ['TB', 'terabyte', 'terabytes'], { group: 'si' }),
  U('PB', 'Petabyte', 'PB', 'data', 1e15, ['PB', 'petabyte', 'petabytes'], { group: 'si' }),
  U('KiB', 'Kibibyte', 'KiB', 'data', 1024, ['KiB', 'kibibyte', 'kibibytes'], { group: 'iec' }),
  U('MiB', 'Mebibyte', 'MiB', 'data', 1024 ** 2, ['MiB', 'mebibyte', 'mebibytes'], { group: 'iec' }),
  U('GiB', 'Gibibyte', 'GiB', 'data', 1024 ** 3, ['GiB', 'gibibyte', 'gibibytes'], { group: 'iec' }),
  U('TiB', 'Tebibyte', 'TiB', 'data', 1024 ** 4, ['TiB', 'tebibyte', 'tebibytes'], { group: 'iec' }),
  U('PiB', 'Pebibyte', 'PiB', 'data', 1024 ** 5, ['PiB', 'pebibyte', 'pebibytes'], { group: 'iec' }),
  U('kbit', 'Kilobit', 'kbit', 'data', 1000 * 0.125, ['kbit', 'kb', 'Kb', 'kilobit', 'kilobits']),
  U('Mbit', 'Megabit', 'Mbit', 'data', 1e6 * 0.125, ['Mbit', 'Mb', 'megabit', 'megabits']),
  U('Gbit', 'Gigabit', 'Gbit', 'data', 1e9 * 0.125, ['Gbit', 'Gb', 'gigabit', 'gigabits']),

  U('deg', 'Degree', '°', 'angle', 1, ['deg', 'degree', 'degrees', '°']),
  U('rad', 'Radian', 'rad', 'angle', 180 / Math.PI, ['rad', 'radian', 'radians']),
  U('grad', 'Gradian', 'grad', 'angle', 0.9, ['grad', 'gradian', 'gradians', 'gon']),
  U('arcmin', 'Arcminute', '′', 'angle', 1 / 60, ['arcmin', 'arcminute', 'arcminutes', 'amin', '′']),
  U('arcsec', 'Arcsecond', '″', 'angle', 1 / 3600, ['arcsec', 'arcsecond', 'arcseconds', 'asec', '″']),
  U('turn', 'Turn', 'tr', 'angle', 360, ['tr', 'turn', 'turns', 'rev', 'revolution', 'revolutions']),

  U('kml', 'Kilometer per litre', 'km/L', 'fuel', 1, ['km/L', 'km/l', 'kml', 'kilometer per litre', 'kilometre per litre']),
  U('l100', 'Litre per 100 km', 'L/100 km', 'fuel', 1, ['L/100 km', 'L/100km', 'l/100 km', 'l/100km', 'liter per 100 km', 'litre per 100 km'], { inverse: true }),
  U('mpg', 'Mile per gallon (US)', 'mpg', 'fuel', 1, ['mpg', 'mpg US', 'mpg (US)', 'mile per gallon', 'miles per gallon'], { fuel: 'mpgUS' }),
  U('mpguk', 'Mile per gallon (UK)', 'mpg UK', 'fuel', 1, ['mpg UK', 'mpg (UK)', 'mpgUK', 'imperial mpg'], { fuel: 'mpgUK' }),
  U('mipl', 'Mile per litre', 'mi/L', 'fuel', 1, ['mi/L', 'mi/l', 'mile per litre', 'miles per litre', 'mile per liter'], { fuel: 'mipl' }),
];

const US_GAL_L = 3.785411784;
const UK_GAL_L = 4.54609;
const MI_KM = 1.609344;

export function currencyUnits(rates = DEFAULT_RATES) {
  const table = rates?.rates || DEFAULT_RATES.rates;
  return Object.keys(table).map((code) =>
    U(`cur-${code}`, code, code, 'currency', table[code], [code, code.toLowerCase()], {
      rate: table[code],
    }),
  );
}

export function customToUnit(def) {
  const base = BUILTIN_UNITS.find((unit) => unit.id === def.baseId);
  const factor = base ? def.factor * (base.factor ?? 1) : def.factor;
  return U(
    def.id || `custom-${def.symbol}`,
    def.name,
    def.symbol,
    def.category,
    factor,
    [def.symbol, def.name, `${def.name}s`, def.symbol.toLowerCase()],
    { custom: true, baseId: def.baseId, equals: def.factor },
  );
}

export function allUnits({ customUnits = [], rates = DEFAULT_RATES } = {}) {
  return [
    ...BUILTIN_UNITS,
    ...customUnits.map(customToUnit),
    ...currencyUnits(rates),
  ];
}

export function unitsIn(category, extras = {}) {
  return allUnits(extras).filter((unit) => unit.category === category);
}

export function getUnit(key, category, extras = {}) {
  const pool = category ? unitsIn(category, extras) : allUnits(extras);
  const raw = String(key);
  const lower = raw.toLowerCase();
  return (
    pool.find((unit) => unit.id === raw || unit.symbol === raw) ||
    pool.find((unit) => unit.aliases.some((alias) => alias === raw)) ||
    pool.find((unit) => unit.id.toLowerCase() === lower || unit.symbol.toLowerCase() === lower) ||
    pool.find((unit) => unit.aliases.some((alias) => alias.toLowerCase() === lower)) ||
    pool.find((unit) => unit.name.toLowerCase() === lower)
  );
}

function aliasEntries(units) {
  const entries = [];
  for (const unit of units) {
    const seen = new Set();
    for (const alias of [unit.symbol, unit.name, ...unit.aliases]) {
      if (!alias || seen.has(alias)) continue;
      seen.add(alias);
      entries.push({ alias, unit, lower: alias.toLowerCase() });
    }
  }
  entries.sort((a, b) => b.alias.length - a.alias.length || a.alias.localeCompare(b.alias));
  return entries;
}

function isBoundary(text, index) {
  if (index >= text.length) return true;
  const ch = text[index];
  return !/[A-Za-z0-9µμ²³°′″]/.test(ch);
}

export function matchUnitAt(text, start, extras = {}, category = null) {
  const units = allUnits(extras);
  const slice = text.slice(start);
  const entries = aliasEntries(units);
  const hits = [];

  for (const entry of entries) {
    const { alias } = entry;
    if (slice.length < alias.length) continue;
    const piece = slice.slice(0, alias.length);
    const caseSensitive = /[A-Z]/.test(alias) && /[a-z]/.test(alias) || alias === 'MB' || alias === 'Mb' || alias === 'kB' || alias === 'KB' || alias === 'Kb' || alias === 'B' || alias === 'C' || alias === 'F' || alias === 'K' || alias === 'R' || alias === 'W' || alias === 'J' || alias === 'T' || alias === 'Pa';
    const matched = piece === alias || (!caseSensitive && piece.toLowerCase() === entry.lower) || (alias === 'KB' && piece === 'KB') || (alias === 'kB' && (piece === 'kB' || piece === 'KB'));
    if (!matched) continue;
    if (!isBoundary(text, start + alias.length) && /[A-Za-z]/.test(alias[alias.length - 1])) continue;
    hits.push({ unit: entry.unit, length: alias.length, alias, exact: piece === alias });
  }

  if (!hits.length) return null;
  const longest = hits[0].length;
  let top = hits.filter((hit) => hit.length === longest);
  const exact = top.filter((hit) => hit.exact);
  if (exact.length) top = exact;

  const uniqueUnits = [];
  for (const hit of top) {
    if (!uniqueUnits.some((item) => item.unit.id === hit.unit.id)) uniqueUnits.push(hit);
  }

  if (category) {
    const inCat = uniqueUnits.filter((hit) => hit.unit.category === category);
    if (inCat.length === 1) return inCat[0];
    if (inCat.length > 1) {
      const preferred = preferDefault(inCat, category);
      if (preferred) return preferred;
    }
  }

  if (uniqueUnits.length === 1) return uniqueUnits[0];

  const preferred = preferDefault(uniqueUnits, category);
  if (preferred) return preferred;

  return { ambiguous: uniqueUnits.map((hit) => hit.unit), length: longest, alias: uniqueUnits[0].alias };
}

function preferDefault(hits, category) {
  const ids = hits.map((hit) => hit.unit.id);
  if (ids.includes('cup') || ids.includes('cook-cup')) {
    const want = category === 'volume' ? 'cup' : category === 'cooking' ? 'cook-cup' : hits.find((h) => h.unit.id === 'cook-cup' || h.unit.id === 'cup');
    if (typeof want === 'string') return hits.find((hit) => hit.unit.id === want);
    if (want) return want;
  }
  if (category) {
    const inCat = hits.filter((hit) => hit.unit.category === category);
    if (inCat.length === 1) return inCat[0];
  }
  const cooking = hits.find((hit) => hit.unit.category === 'cooking');
  const volume = hits.find((hit) => hit.unit.category === 'volume');
  if (cooking && volume && hits.length === 2) return cooking;
  return null;
}

export function findUnitCandidates(token, extras = {}) {
  const lower = token.toLowerCase();
  return allUnits(extras).filter(
    (unit) =>
      unit.symbol === token ||
      unit.symbol.toLowerCase() === lower ||
      unit.name.toLowerCase() === lower ||
      unit.aliases.some((alias) => alias === token || alias.toLowerCase() === lower),
  );
}

export function linearUnits(category, extras = {}) {
  return unitsIn(category, extras).filter(
    (unit) => !unit.affine && !unit.inverse && !unit.fuel && unit.category !== 'currency' && !unit.custom,
  );
}

export function validateCustomUnit(def, extras = {}) {
  const name = String(def.name || '').trim();
  const symbol = String(def.symbol || '').trim();
  const factor = Number(def.factor);
  if (!name || !symbol) return 'Name or symbol already in use';
  if (!Number.isFinite(factor) || factor <= 0) return 'Enter a number above zero';
  if (CUSTOM_BLOCKED.has(def.category)) return 'Enter a number above zero';
  const pool = allUnits(extras).filter((unit) => unit.id !== def.id);
  const clash = pool.some(
    (unit) =>
      unit.category === def.category &&
      (unit.name.toLowerCase() === name.toLowerCase() ||
        unit.symbol === symbol ||
        unit.aliases.some((alias) => alias === symbol || alias.toLowerCase() === name.toLowerCase())),
  );
  if (clash) return 'Name or symbol already in use';
  return null;
}

export { US_GAL_L, UK_GAL_L, MI_KM };
