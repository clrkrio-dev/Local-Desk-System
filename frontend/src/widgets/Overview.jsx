import Tasks from '../components/Tasks.jsx'
import Activity from './Activity.jsx'
import Agenda from './Agenda.jsx'
import Clock from './Clock.jsx'
import Countdown from './Countdown.jsx'
import GitHub from './GitHub.jsx'
import Weather from './Weather.jsx'

export default function Overview({ now, log, notify, tasks }) {
  return (
    <>
      <Clock now={now} />
      <Countdown now={now} notify={notify} />
      <Weather notify={notify} />
      <Activity log={log} now={now} />
      <Agenda now={now} notify={notify} />
      <GitHub />
      <Tasks {...tasks} />
    </>
  )
}
