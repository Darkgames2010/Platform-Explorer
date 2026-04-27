import { Router as WouterRouter, Switch, Route } from "wouter";
import Game from "@/pages/Game";

function App() {
  return (
    <WouterRouter base={import.meta.env.BASE_URL.replace(/\/$/, "")}>
      <Switch>
        <Route path="/" component={Game} />
        <Route>
          <div className="min-h-screen flex items-center justify-center text-white bg-[#0f0e17]">
            <p>Not found</p>
          </div>
        </Route>
      </Switch>
    </WouterRouter>
  );
}

export default App;
