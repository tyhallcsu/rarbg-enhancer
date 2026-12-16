#!/bin/sh
# exits non-zero while .panel.open's transition overrides the reduced-motion transition:none
exec node --test test/review-114-reduced-motion.test.mjs
