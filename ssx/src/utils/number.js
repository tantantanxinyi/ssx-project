export const isNegative = (str) => {
  return Number(str.toString().replace(/\%/, "")) < 0;
};

export const isPositive = (str) => {
  return Number(str.toString().replace(/\%/, "")) > 0;
};

export const isZero = (str) => {
  return Number(str.toString().replace(/\%/, "")) === 0;
};

export const getTypeByName = (types, name) => {
  let res = types.filter((item) => {
    return item.title === name;
  });
  if (res && res.length) {
    return res[0];
  }
};
