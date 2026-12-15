await sleep(1500); var k=(win.location.search.match(/chk=(\w+)/)||[])[1]; win.LabKit.checks[k]().forEach(function(r){log(JSON.stringify(r))}); return "";
