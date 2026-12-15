await sleep(1200);
var o = [];
doc.querySelectorAll(".tab-btn").forEach(function (b) { b.click(); var t = doc.querySelector('[data-page="' + b.dataset.for + '"]'); o.push([b.textContent, t.offsetHeight, t.scrollHeight, t.textContent.slice(0, 60)]); });
return o;
