import { useEffect, useState } from "react";
import DatePicker from "react-datepicker";
import "react-datepicker/dist/react-datepicker.css";
import './createSchedule.css'
import { eachDayOfInterval, isSameDay } from "date-fns";
import ToggleButton from '@mui/material/ToggleButton';
import ToggleButtonGroup from '@mui/material/ToggleButtonGroup';


export default function CreateSchedule({ selectedDates, setSelectedDates }) {

    const [startDate, setStartDate] = useState(new Date());
    const [endDate, setEndDate] = useState(new Date());
    const [weekSelect, setWeekSelect] = useState([]);

    const createRange = (e) => {
        e.preventDefault();
        if (startDate && endDate) {
            const range = eachDayOfInterval({
                start: startDate,
                end: endDate
            });
            setSelectedDates(range);
        } else {
            console.error("Please select both start and end dates.");
        }
    }

    const handleWeekdayToggle = (e, newWeekSelect) => {
        let newWeekNumbers = newWeekSelect.map(d => Number(d));
        let day = newWeekNumbers.find(d => !weekSelect.includes(d)) ??
            weekSelect.find(d => !newWeekNumbers.includes(d));

        if (weekSelect.includes(day)) {
            setWeekSelect(weekSelect.filter(d => d !== day));
            setSelectedDates(selectedDates.filter(date => date.getDay() !== day));
        } else {
            setWeekSelect(newWeekNumbers);
            const theRange = eachDayOfInterval({
                start: startDate,
                end: endDate
            });
            const newDates = theRange.filter(date =>
                date.getDay() === day ||
                selectedDates.some(d => isSameDay(d, date)));
            setSelectedDates(newDates);
        }
    };

    useEffect(() => {
    }, [selectedDates, weekSelect]);

    return (
        <div>
            <h2>Create Schedule</h2>
            <p>Please choose a start and end date</p>
            <form>
                <div>
                    <label>Start Date:</label>
                    <DatePicker selected={startDate} onChange={date => setStartDate(date)} />
                </div>
                <div>
                    <label>End Date:</label>
                    <DatePicker selected={endDate} onChange={date => setEndDate(date)} />
                </div>

                <p>Select the days of the week, or select all days:</p>

                <div className='toggleButtonDiv'>
                    <ToggleButtonGroup
                        value={weekSelect}
                        color="secondary"
                        onChange={handleWeekdayToggle}
                    >
                        <ToggleButton value={0} >Su</ToggleButton>
                        <ToggleButton value={1} >Mo</ToggleButton>
                        <ToggleButton value={2} >Tu</ToggleButton>
                        <ToggleButton value={3} >We</ToggleButton>
                        <ToggleButton value={4} >Th</ToggleButton>
                        <ToggleButton value={5} >Fr</ToggleButton>
                        <ToggleButton value={6} >Sa</ToggleButton>
                    </ToggleButtonGroup>
                </div>
                <button onClick={createRange}>Select all Days</button>
            </form>

            <form action="">
                <div className="datepicker-inline-wrapper" >
                    <DatePicker
                        selectedDates={selectedDates}
                        selectsMultiple
                        onChange={(date) => setSelectedDates(date)}
                        minDate={startDate}
                        maxDate={endDate}
                        shouldCloseOnSelect={false}
                        inline
                    >
                        <div style={{ color: "blue" }}>Or click to add/remove a day</div>
                    </DatePicker>
                </div>
            </form>
        </div>
    )
}