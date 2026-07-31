var longestCommonPrefix = function (strs) {
  var first = strs[0];
  for (var i = 0; i < first.length; i++) {
    for (var j = 1; j < strs.length; j++) {
      if (first[i] !== strs[j][i]) {
        return first.slice(0, i);
      }
    }
  }
 return first
};
console.log(longestCommonPrefix(["flower", "flow", "flight"]));
console.log(longestCommonPrefix(["dog", "racecar", "car"])); 
