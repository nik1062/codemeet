const express = require('express');
const router = express.Router();

router.post('/', (req, res) => {
  const { source_code, language_id } = req.body;

  // Simulate a brief delay (e.g., execution time)
  setTimeout(() => {
    // Basic mock logic: if code contains 'error', return stderr
    if (source_code && (source_code.includes('error') || source_code.includes('Error'))) {
      res.json({
        stdout: null,
        stderr: "Traceback (most recent call last):\n  File \"solution.py\", line 5, in <module>\n    raise ValueError(\"Mock Error Triggered\")\nValueError: Mock Error Triggered\n",
        status: { id: 11, description: "Runtime Error (NZEC)" }
      });
    } else {
      res.json({
        stdout: "Memory: 14.2 MB | Execution Time: 28 ms\n\nExecution Result: [0, 1]\n",
        stderr: null,
        status: { id: 3, description: "Accepted" }
      });
    }
  }, 1000);
});

module.exports = router;
