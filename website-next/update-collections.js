const fs = require('fs');
const path = require('path');

const collectionsDir = path.join(__dirname, 'collections');

fs.readdir(collectionsDir, (err, files) => {
  if (err) {
    console.error('Could not list the directory.', err);
    process.exit(1);
  }

  files.forEach((file, index) => {
    const filePath = path.join(collectionsDir, file);

    fs.readFile(filePath, 'utf8', (err, data) => {
      if (err) {
        console.error(err);
        return;
      }

      let result = data.replace(/from 'payload\/types'/g, "from 'payload'");
      
      // Also check for other potential v2 -> v3 changes if needed
      // For now, just the types import is the main one.

      fs.writeFile(filePath, result, 'utf8', (err) => {
        if (err) return console.log(err);
        console.log(`Updated ${file}`);
      });
    });
  });
});
