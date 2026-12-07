function operator(proxies) {
  const getSpeed = (name) => {
    const match = name.match(/([\d.]+)\s*(MB|KB)\/s/i);
    if (!match) return -1;
    const val = parseFloat(match[1]);
    return match[2].toUpperCase() === 'KB' ? val / 1024 : val;
  };

  return proxies.sort((a, b) => getSpeed(b.name) - getSpeed(a.name));
}
 