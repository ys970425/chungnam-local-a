await sleep(1500); var k=(win.location.search.match(/chk=(\w+)/)||[])[1]; win.LabKit.checks[k](0).forEach(function(r){log(JSON.stringify(r))}); return "";
