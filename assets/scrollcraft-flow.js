// Flow reveal and cue easing excerpts from nateherkai/scroll-craft, engine/scrollcraft.js (MIT).
const scrollCraftCue = (function () {
  var clamp = function (x, a, b) { return x < a ? a : x > b ? b : x; };
  var clamp01 = function (x) { return clamp(x, 0, 1); };
  var smooth = function (x) { x = clamp01(x); return x * x * (3 - 2 * x); };
  return (progress, from, to) => smooth((progress - from) / Math.max(to - from, 0.001));
})();
// Only the flow observer is needed for the static catalogue.
(function (root) {
    root.classList.add('sc-ready');
    var io;
    if ('IntersectionObserver' in window) {
      io = new IntersectionObserver(function (entries) {
        entries.forEach(function (e) {
          if (!e.isIntersecting) return;
          var el = e.target;
          el.classList.add('sc-in');
          var stagger = parseFloat(el.getAttribute('data-sc-stagger'));
          if (!isNaN(stagger)) {
            Array.prototype.forEach.call(el.children, function (kid, i) {
              // Delay only the entrance, keeping hover feedback immediate.
              kid.style.setProperty('--stagger', (i * stagger) + 'ms');
              kid.classList.add('sc-in');
            });
          }
          io.unobserve(el);
        });
      }, { rootMargin: '0px 0px -12% 0px', threshold: 0.01 });
      Array.prototype.forEach.call(root.querySelectorAll('[data-sc-in]'), function (el) { io.observe(el); });
    } else {
      Array.prototype.forEach.call(root.querySelectorAll('[data-sc-in]'), function (el) { el.classList.add('sc-in'); });
    }
})(document.getElementById('skills'));
