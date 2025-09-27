export const Board = () => {
  return (
    <div
      style={{
        position: "absolute",
        height: "100%",
        width: " 100%",
        border: "0px dashed red",
        display: "grid",
        gridTemplateColumns: "repeat(8, 1fr)",
        gridTemplateRows: "repeat(8, 1fr)",
      }}
    >
      {[1, 2, 3, 4, 5, 6, 7, 8].map((i) =>
        [1, 2, 3, 4, 5, 6, 7, 8].map((j) => (
          <div
            key={`${i - j}`}
            style={{
              gridColumn: `${i} / span 1`,
              gridRow: `${j} / span 1`,
              backgroundColor:
                (i % 2 === 0 && j % 2 === 1) || (i % 2 === 1 && j % 2 === 0)
                  ? "#b58863"
                  : "#f0d9b5",
            }}
          ></div>
        ))
      )}
    </div>
  );
};
