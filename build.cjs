const fs=require('node:fs');
const html=fs.readFileSync('index.html','utf8');
const js=fs.readFileSync('app.js','utf8').replace(/if\('serviceWorker' in navigator.*/,'');
fs.writeFileSync('PG-Fit.html',html.replace(/<link rel="manifest".*?<style>/,'<style>').replace('<script src="./app.js"></script>',()=>'<script>'+js+'</script>'));
