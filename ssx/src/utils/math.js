import BigNumber from "bignumber.js";
String.prototype.add = Number.prototype.add = function (b) {
  let a = this;
  let p1 = new BigNumber(a);
  let p2 = new BigNumber(b);
  return p1.plus(p2).toString();
};

String.prototype.subtract = Number.prototype.subtract = function (b) {
  let a = this;
  let p1 = new BigNumber(a);
  let p2 = new BigNumber(b);
  return p1.minus(p2).toString();
};

String.prototype.mul = Number.prototype.mul = function (b) {
  let a = this;
  let p1 = new BigNumber(a);
  let p2 = new BigNumber(b);
  return p1.times(p2).toString();
};

String.prototype.div = Number.prototype.div = function (b) {
  let a = this;
  let p1 = new BigNumber(a);
  let p2 = new BigNumber(b);
  return p1.dividedBy(p2).toString();
};

String.prototype.toFixed2 = Number.prototype.toFixed2 = function (n) {
  return new BigNumber(this).toFixed(n || 0);
};

String.prototype.toFormat = Number.prototype.toFormat = function (n) {
  if (typeof n === "undefined" || n === null) {
    let str = this.toString();
    let index = str.lastIndexOf(".");
    if (index > -1) {
      n = str.length - index - 1;
    } else {
      n = 0;
    }
  }
  return new BigNumber(this).toFormat(n);
};

//科学计数法转数字
String.prototype.nts = Number.prototype.nts =  function () {
  let a = this;
  let b = 0; 
  var allNumReg = /^[+-]?(\d*)(\.\d+)?([e,E][-,+]?(\d+))?$/;
  if (!isNaN(a) && allNumReg.test(a)) {
    a = parseFloat(a);
      let eformat = a.toExponential();
      let tmpArray = eformat.match(/\d(?:\.(\d*))?e([+-]\d+)/);
      b = a.toFixed(Math.max(0, (tmpArray[1] || '').length - tmpArray[2]));
  }
  return b;
};
export default BigNumber;
