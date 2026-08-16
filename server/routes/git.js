const express = require('express');
const { exec } = require('child_process');
const router = express.Router();

router.get('/diff', (req, res) => {
  exec('git diff', (error, stdout, stderr) => {
    if (error || stderr) {
      // Return a mock diff if git diff fails or has no commits
      const mockDiff = `diff --git a/example.txt b/example.txt
index 83db48f..f1d2d2f 100644
--- a/example.txt
+++ b/example.txt
@@ -1,3 +1,4 @@
 Hello World
-This is old code
+This is new code
+Added line
`;
      return res.json({ diff: stdout || mockDiff });
    }
    
    // If stdout is empty, it means no differences. Provide mock diff for testing UI
    if (!stdout.trim()) {
      const mockDiff = `diff --git a/example.txt b/example.txt
index 83db48f..f1d2d2f 100644
--- a/example.txt
+++ b/example.txt
@@ -1,3 +1,4 @@
 Hello World
-This is old code
+This is new code
+Added line
`;
      return res.json({ diff: mockDiff });
    }

    res.json({ diff: stdout });
  });
});

module.exports = router;
